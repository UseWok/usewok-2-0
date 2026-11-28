import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3.24.2';
import { createStripeClient } from '../_shared/stripe.ts';
import { AUTHORITY_PRICE_CENTS, authorityNeedsConfirmation, subscriptionBlocksPurchase, authorityPurchaseRoute, authoritySubscriptionMatches } from '../_shared/authority-rules.js';
import { fulfillAuthorityInvoice } from '../_shared/authority-invoice.ts';

const Body = z.object({ action: z.enum(['preview','purchase','confirm']), workspaceId: z.string().uuid(), environment: z.enum(['sandbox','live']), confirmed: z.boolean().optional(), requestKey: z.string().uuid().optional(), returnUrl: z.string().url().max(1000).optional() }).strict();
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: {...corsHeaders, 'Content-Type':'application/json','Cache-Control':'no-store'} });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers:corsHeaders});
  if (req.method !== 'POST') return json({error:'Method not allowed'},405);
  try {
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'); const anon = Deno.env.get('SUPABASE_ANON_KEY');
    if (!url || !key || !anon) throw new Error('Billing configuration unavailable');
    const db = createClient(url,key,{auth:{persistSession:false}});
    const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
    if (!token) return json({error:'Sign in to your workspace'},401);
    const {data:{user},error:authError} = await db.auth.getUser(token);
    if (authError || !user) return json({error:'Sign in to your workspace'},401);
    const parsed = Body.safeParse(await req.json()); if (!parsed.success) return json({error:'Invalid purchase request'},400);
    const b = parsed.data;
    const {data:order,error:orderError} = await db.from('orders').select('id,customer_id,stripe_customer_id,environment,metadata')
      .eq('id',b.workspaceId).eq('customer_id',user.id).eq('status','paid').is('archived_at',null).maybeSingle();
    if (orderError || !order || order.environment !== b.environment || (order.metadata?.simulation && b.environment !== 'sandbox')) return json({error:'An eligible paid workspace is required'},403);
    const caller = createClient(url,anon,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false}});
    const {data:offer,error:offerError} = await caller.rpc('resolve_authority_offer',{_workspace_id:order.id});
    if (offerError || !offer?.visible) return json({error:'Authority is not available for this workspace yet'},403);
    const stripe = createStripeClient(b.environment);
    const prices = await stripe.prices.list({lookup_keys:['authority_monthly'],limit:1});
    const price = prices.data[0];
    if (!price?.active || price.unit_amount !== AUTHORITY_PRICE_CENTS || price.currency !== 'usd' || price.recurring?.interval !== 'month') throw new Error('Authority price is unavailable');
    let customerId = order.stripe_customer_id;
    if (!customerId) {
      if (b.action === 'preview') return json({saved:null,amount_cents:AUTHORITY_PRICE_CENTS,currency:'usd'});
      if (b.action === 'confirm') return json({error:'No pending purchase to confirm'},409);
      if (!offer.can_purchase) return json({error:'Manage your existing subscription in Settings'},409);
      const customer = await stripe.customers.create({email:user.email,metadata:{userId:user.id,orderId:order.id}},{idempotencyKey:`authority-customer-${order.id}`});
      customerId = customer.id;
      const {error} = await db.from('orders').update({stripe_customer_id:customerId}).eq('id',order.id); if(error) throw error;
    }
    const customer = await stripe.customers.retrieve(customerId,{expand:['invoice_settings.default_payment_method']});
    if (customer.deleted) return json({error:'Your billing account is unavailable'},409);
    if (customer.metadata.userId && customer.metadata.userId !== user.id) return json({error:'Your billing account needs attention. Contact support.'},403);
    let pm = customer.invoice_settings.default_payment_method;
    if (typeof pm === 'string') pm = await stripe.paymentMethods.retrieve(pm);
    if (!pm) pm = (await stripe.paymentMethods.list({customer:customerId,type:'card',limit:1})).data[0];
    const pmCustomer = pm && (typeof pm.customer === 'string' ? pm.customer : pm.customer?.id);
    const saved = pm?.card && pmCustomer === customerId ? {brand:pm.card.brand,last4:pm.card.last4} : null;
    const subs = [];
    for await (const s of stripe.subscriptions.list({customer:customerId,status:'all',limit:100})) subs.push(s);
    const current = subs.find((s) => s.metadata.priceId === 'authority_monthly' && subscriptionBlocksPurchase(s));
    if (b.action === 'preview') return json({saved,amount_cents:AUTHORITY_PRICE_CENTS,currency:'usd',current:current?.id ?? null});
    if (current) {
      if (!authoritySubscriptionMatches(current,user.id,order.id,customerId)) return json({error:'Authority already exists for another workspace. Manage it in Settings.'},409);
      const sub = await stripe.subscriptions.retrieve(current.id,{expand:['latest_invoice.confirmation_secret']});
      const inv = sub.latest_invoice;
      if (inv && typeof inv !== 'string' && inv.status === 'paid') {
        const result = await fulfillAuthorityInvoice(db,inv,b.environment);
        return json({status:'succeeded',order_id:result?.orderId,subscription_id:sub.id});
      }
      if (sub.status !== 'incomplete') return json({error:'Your subscription needs attention. Manage it in Settings.'},409);
      return json({status:'requires_action',clientSecret:inv && typeof inv !== 'string' ? inv.confirmation_secret?.client_secret : null,subscription_id:sub.id});
    }
    if (offerError || !offer?.can_purchase) return json({error:'Authority is not available for this workspace yet'},403);
    if (authorityNeedsConfirmation(b.action,saved,b.confirmed)) return json({error:'Confirm the $49 monthly subscription before purchasing'},400);
    if (b.action === 'confirm' && !b.requestKey) return json({error:'No pending purchase to confirm'},400);
    if (!b.requestKey) return json({error:'A purchase request key is required'},400);
    const {data:pending,error:pendingError}=await db.from('authority_purchase_attempts').select('*').eq('user_id',user.id).eq('environment',b.environment).eq('workspace_id',order.id).in('status',['pending','processing']).order('created_at',{ascending:false}).limit(1).maybeSingle();
    if(pendingError)throw pendingError;
    if(pending?.stripe_session_id){
      const old=await stripe.checkout.sessions.retrieve(pending.stripe_session_id);
      if(old.status==='expired'){const {error}=await db.from('authority_purchase_attempts').update({status:'expired'}).eq('id',pending.id);if(error)throw error;return json({error:'Checkout expired. Start a new purchase.',restart:true},409);}
    }
    if(pending?.stripe_subscription_id){
      const old=await stripe.subscriptions.retrieve(pending.stripe_subscription_id);
      if(['canceled','incomplete_expired'].includes(old.status)){const {error}=await db.from('authority_purchase_attempts').update({status:'expired'}).eq('id',pending.id);if(error)throw error;return json({error:'This purchase ended. Start a new purchase.',restart:true},409);}
    }
    const {data:reserved,error:attemptError} = b.action==='confirm'
      ? await db.from('authority_purchase_attempts').select('*').eq('user_id',user.id).eq('environment',b.environment).eq('workspace_id',order.id).eq('request_key',b.requestKey).maybeSingle()
      : await db.rpc('reserve_authority_purchase',{_user_id:user.id,_workspace_id:order.id,_environment:b.environment,_request_key:b.requestKey});
    if (attemptError || !reserved) throw new Error('No resumable purchase. Please start again.');
    if (['expired','failed','succeeded'].includes(reserved.status)) return json({error:'This purchase ended. Start a new purchase.',restart:true},409);
    if(b.action==='confirm'&&!reserved.stripe_subscription_id&&!reserved.stripe_session_id)return json({error:'No payment has been started'},409);
    const {data:attempt,error:routeError}=await db.rpc('lock_authority_purchase_route',{_attempt_id:reserved.id,_route:authorityPurchaseRoute(reserved,saved)});
    if(routeError)throw routeError;
    if (attemptError || !attempt) throw new Error('Another purchase is pending. Please try again to resume it.');
    if (attempt.purchase_route === 'checkout') {
      if (!b.returnUrl) return json({error:'A return URL is required'},400);
      const back = new URL(b.returnUrl);
      if (!(back.protocol==='https:' && (/^(www\.)?usewok\.com$/.test(back.hostname) || /^[\w-]+\.lovable\.app$/.test(back.hostname))) && !(back.protocol==='http:' && back.hostname==='localhost')) return json({error:'Invalid return URL'},400);
      const session = attempt.stripe_session_id ? await stripe.checkout.sessions.retrieve(attempt.stripe_session_id) : await stripe.checkout.sessions.create({
        customer:customerId,mode:'subscription',ui_mode:'embedded_page',return_url:b.returnUrl,line_items:[{price:price.id,quantity:1}],
        metadata:{userId:user.id,priceId:'authority_monthly',parentOrderId:order.id},
        subscription_data:{metadata:{userId:user.id,priceId:'authority_monthly',parentOrderId:order.id,purchaseAttempt:attempt.id}},
      },{idempotencyKey:`authority-checkout-${attempt.id}`});
      const {error} = await db.from('authority_purchase_attempts').update({stripe_session_id:session.id,status:session.status==='expired'?'expired':'processing'}).eq('id',attempt.id); if(error) throw error;
      if (session.status==='expired') return json({error:'This checkout expired. Start a new purchase.'},409);
      if (session.subscription && session.payment_status==='paid') {
        const subId = typeof session.subscription==='string'?session.subscription:session.subscription.id;
        const sub = await stripe.subscriptions.retrieve(subId,{expand:['latest_invoice']});
        if(sub.latest_invoice && typeof sub.latest_invoice!=='string') {const result=await fulfillAuthorityInvoice(db,sub.latest_invoice,b.environment);return json({status:'succeeded',order_id:result?.orderId});}
      }
      return json({status:'checkout',clientSecret:session.client_secret});
    }
    if(!attempt.stripe_subscription_id&&(!saved||!pm))return json({error:'Your saved card is unavailable. Update your card in Settings.'},409);
    const sub = attempt.stripe_subscription_id ? await stripe.subscriptions.retrieve(attempt.stripe_subscription_id,{expand:['latest_invoice.confirmation_secret']}) : await stripe.subscriptions.create({
      customer:customerId,items:[{price:price.id}],default_payment_method:pm?.id,
      payment_behavior:'default_incomplete',payment_settings:{save_default_payment_method:'on_subscription'},
      metadata:{userId:user.id,priceId:'authority_monthly',parentOrderId:order.id,purchaseAttempt:attempt.id},expand:['latest_invoice.confirmation_secret'],
    },{idempotencyKey:`authority-subscription-${attempt.id}`});
    const {error:saveError} = await db.from('authority_purchase_attempts').update({stripe_subscription_id:sub.id,status:'processing'}).eq('id',attempt.id); if(saveError) throw saveError;
    const inv = sub.latest_invoice;
    if(inv && typeof inv!=='string' && inv.status==='paid') {
      const result = await fulfillAuthorityInvoice(db,inv,b.environment);
      const {error} = await db.from('authority_purchase_attempts').update({status:'succeeded'}).eq('id',attempt.id); if(error) throw error;
      return json({status:'succeeded',order_id:result?.orderId,subscription_id:sub.id});
    }
    return json({status:'requires_action',clientSecret:inv && typeof inv!=='string' ? inv.confirmation_secret?.client_secret : null,subscription_id:sub.id});
  } catch(e) {
    console.error('purchase-authority',e instanceof Error?e.message:'Unknown error');
    return json({error:e instanceof Error?e.message:'Purchase unavailable. Retry to resume your pending purchase.'},400);
  }
});