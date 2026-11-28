import {corsHeaders} from 'npm:@supabase/supabase-js@2/cors';
import {z} from 'npm:zod@3.25.76';
import {Agent,fetch as pinnedFetch} from 'npm:undici@6.21.3';
import {adminPrincipal,runAdminService,serverDb} from '../_shared/admin-service.ts';
import {sameHash} from '../_shared/agent-access.js';
import {publicAddress} from '../_shared/directory-rules.js';
import {createStripeClient} from '../_shared/stripe.ts';
import {campaignProductionContext,productionInstructions} from '../_shared/campaign-context.js';
import {genuineAutomationOrder,automationLaunched,receiverAllowed,sameAutomationContext,validAutomationAck,supersedeAutomationJob} from '../_shared/automation-rules.js';
import {sendCampaignConfirmation} from '../_shared/campaign-confirmation.ts';
import {eveningSyncPolicy} from '../_shared/evening-sync.js';
import {dispatchWork} from '../_shared/dispatch-work.js';
import {approvedAddonRefunds} from '../_shared/datafast-claim.js';

function hostedWork(work:Promise<unknown>) {
 // @ts-ignore EdgeRuntime belongs to the hosted worker.
 return dispatchWork(work,typeof EdgeRuntime!=='undefined'?EdgeRuntime:null);
}

const headers={...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const Body=z.discriminatedUnion('action',[
 z.object({action:z.literal('status')}),
 z.object({action:z.literal('preview'),workspace_id:z.string().uuid()}),
 z.object({action:z.literal('replay'),workspace_id:z.string().uuid(),dispatch:z.boolean().default(false)}),
 z.object({action:z.literal('retry'),job_id:z.string().uuid()}),
 z.object({action:z.literal('process')}),
 z.object({action:z.literal('test_email'),workspace_id:z.string().uuid()}),
 z.object({action:z.literal('launch_test'),workspace_id:z.string().uuid()}),
 z.object({action:z.literal('resume'),workspace_id:z.string().uuid()}),
 z.object({action:z.literal('create_test'),email:z.string().email().max(200)}),
]);

async function payloadFor(db:ReturnType<typeof serverDb>,workspaceId:string){
 const {data:o,error}=await db.from('orders').select('*,products(code,name)').eq('id',workspaceId).maybeSingle();
 if(error||!automationLaunched(o))throw new Error('An authorized prepared and launched campaign is required.');
 const {data:eligible,error:eligibilityError}=await db.rpc('automation_order_eligible',{_workspace_id:workspaceId});if(eligibilityError||!eligible)throw new Error('Campaign authorization unavailable.');
 if(o.payment_source==='stripe'){const stripe=createStripeClient('live');
 const verifyIntent=async(id:string)=>{const intent=await stripe.paymentIntents.retrieve(id,{expand:['latest_charge']});const charge=typeof intent.latest_charge==='object'?intent.latest_charge:null;if(intent.status!=='succeeded'||!charge||charge.refunded||charge.disputed)throw new Error('Payment refunded, disputed or not settled.');if(Number(charge.amount_refunded)>0){const refunds=await stripe.refunds.list({payment_intent:id,limit:100});const{data:claimed}=await db.from('client_addon_deliveries').select('claim_amount_cents').eq('order_id',o.id).eq('addon','datafast').eq('status','claimed');const allowed=(claimed||[]).reduce((n:number,r:{claim_amount_cents:number|null})=>n+Number(r.claim_amount_cents||0),0);if(refunds.has_more||!allowed||!approvedAddonRefunds(refunds.data,o.id,allowed)||refunds.data.reduce((n,r)=>n+r.amount,0)!==charge.amount_refunded)throw new Error('Unverified refund: production paused.');}};
 if(o.stripe_checkout_session_id){
  const session=await stripe.checkout.sessions.retrieve(o.stripe_checkout_session_id);
  const customer=typeof session.customer==='string'?session.customer:session.customer?.id;
  if(session.payment_status!=='paid'||session.status!=='complete'||session.livemode!==true||session.amount_total!==Number(o.amount_paid_cents)||session.currency!==o.currency||customer!==o.stripe_customer_id)throw new Error('Stripe purchase verification failed.');
  if(session.payment_intent)await verifyIntent(typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent.id);
  else throw new Error('Settled payment reference required.');
 }else if(o.stripe_invoice_id){
  const invoice=await stripe.invoices.retrieve(o.stripe_invoice_id);
  const customer=typeof invoice.customer==='string'?invoice.customer:invoice.customer?.id;
  if(invoice.status!=='paid'||!invoice.livemode||invoice.amount_paid!==Number(o.amount_paid_cents)||invoice.currency!==o.currency||customer!==o.stripe_customer_id)throw new Error('Stripe invoice verification failed.');
  const payments=await stripe.invoicePayments.list({invoice:invoice.id,status:'paid',limit:100});
  if(payments.has_more||!payments.data.length)throw new Error('Invoice settlement verification unavailable.');
  for(const payment of payments.data){if(payment.payment.type!=='payment_intent'||!payment.payment.payment_intent)throw new Error('Verified card settlement required.');await verifyIntent(typeof payment.payment.payment_intent==='string'?payment.payment.payment_intent:payment.payment.payment_intent.id);}
 }}
 const {data:beforeHash,error:beforeError}=await db.rpc('campaign_automation_context_hash',{_workspace_id:workspaceId});if(beforeError||!beforeHash)throw new Error('Saved context identity unavailable.');
 const [org,brief,ins,dels,placements]=await Promise.all([
  db.from('organizations').select('name,website_url,questionnaire_answers,selected_social_networks,updated_at').eq('id',o.organization_id).maybeSingle(),
  db.from('brand_briefs').select('data,updated_at').eq('order_id',o.id).maybeSingle(),
  db.from('client_instructions').select('data,submitted_data,revision,submitted_at').eq('order_id',o.id).maybeSingle(),
  db.from('deliverables').select('id,type,channel,title,description,status,planned_at,version,approved_version,content,public_url,review_url,customer_feedback,destinations').eq('workspace_id',o.id).neq('status','cancelled').order('planned_at'),
  db.from('order_delivery_items').select('id,title,status,scheduled_for,resource_snapshot,proof_url,proof_note').eq('order_id',o.id).neq('status','cancelled').order('scheduled_for'),
 ]);
 if([org,brief,ins,dels,placements].some(r=>r.error)||!org.data?.website_url)throw new Error('Complete saved company and campaign context is required.');
 const {data:contextHash,error:hashError}=await db.rpc('campaign_automation_context_hash',{_workspace_id:workspaceId});if(hashError||!sameAutomationContext(beforeHash,contextHash))throw new Error('Saved context changed. Refresh before sending.');
 const exactName=String(brief.data?.data?.company_name||org.data.name);
 const directoryInstructions=' Reconcile legacy anonymous submissions by real external mapping/proof, never row position. Match an existing named slot first; PATCH its actual directory_name, directory_url and proof. Report additional genuine directories via POST /workspaces/:id/placements with directory_name, directory_url, status and available proof_url/proof_note; the catalog is not a reporting cap. Never duplicate a submitted directory or invent its identity.';
 return {schema_version:1,launch:{authorized:true,launched_at:o.brief_locked_at},delivery_api:{base_url:`${Deno.env.get('SUPABASE_URL')}/functions/v1/agent-api`,credential:'USEWOK_DELIVERY_KEY',placements_read:`/workspaces/${o.id}/placements`,placement_update:'/placements/:id'},test_mode:o.automation_test===true,generation:o.automation_test?{mode:'test',text_model:'gemini-2.5-flash-lite',image_model:'gemini-2.5-flash-image',max_generated_items:1,note:'Test client: verify reads and one existing slot only, use the cheapest models, never publish externally.'}:{mode:'live'},context_hash:contextHash,workspace_id:o.id,workspace_url:`https://usewok.com/app?workspace=${o.id}`,client:{name:exactName.charAt(0).toUpperCase()+exactName.slice(1),editorial_name:exactName,website_url:org.data.website_url,questionnaire:org.data.questionnaire_answers,channels:org.data.selected_social_networks},pack:{code:o.products?.code,name:o.products?.name,revision_id:o.product_revision_id,starts_at:o.starts_at,ends_at:o.ends_at,extras:o.metadata?.addOns||[],features:o.metadata?.features||{}},campaign_context:campaignProductionContext(brief.data?.data,productionInstructions(ins.data),{revision:ins.data?.revision??0,submitted_at:ins.data?.submitted_at??null,brief_updated_at:brief.data?.updated_at??null,company_updated_at:org.data.updated_at},org.data.questionnaire_answers,o),publication_contract:{endpoint:'https://pub-flow-core.base44.app/functions/publishDirective',executor:'publishing_control',decision_engine:'deterministic_no_ai',route:'UseWok approval -> Operator -> Publishing Control'},deliverables:(dels.data||[]).map(({content,...d})=>({...d,content,has_content:Boolean(content?.trim()),deliverable_id:d.id,production_key:`${o.id}:${d.id}:v${d.version}`,intro:d.description})),placements:placements.data||[],instructions:'Upsert this workspace by workspace_id. Fill existing deliverable_id/placement id slots, never create duplicate purchased slots. campaign.sync events resume unfinished work and read reviews; NEVER regenerate a filled version. Refresh GET /workspaces/:id/instructions before production. Keep original Markdown, image URLs and intro. Never publish without current-version server approval. Automatic clients use submit-review for immediate server approval, then schedule completed content without waiting; Review clients wait for actual current-version client approval, never a timed approval. Report real directory status/proof through PATCH /placements/:id. No Notion. Acknowledge direction in at most one sentence. content.revision.<deliverable_id>.r<n> events (Operator only): rewrite ONLY that deliverable body following its customer_feedback, keep the locked title, PATCH /deliverables/:id with the new content (this bumps the version) then POST /deliverables/:id/submit-review. When publishing, POST /report with destinations [{platform:"x"|"linkedin"|directory domain, url}] for every exact place it went live.'+directoryInstructions};
}

async function sendPinned(endpoint:string,token:string,body:unknown){
 const u=new URL(endpoint);const ips=(await Promise.all([Deno.resolveDns(u.hostname,'A').catch(()=>[]),Deno.resolveDns(u.hostname,'AAAA').catch(()=>[])])).flat();
 if(!ips.length||ips.some(ip=>!publicAddress(ip)))throw new Error('Receiver network validation failed.');
 const address=ips.find(ip=>!ip.includes(':'))||ips[0];const family=address.includes(':')?6:4;
 const dispatcher=new Agent({connect:{lookup:(_host,options,callback)=>{if(options.all)callback(null,[{address,family}]);else callback(null,address,family);}}});
 try{
  const response=await pinnedFetch(u,{method:'POST',dispatcher,redirect:'manual',signal:AbortSignal.timeout(15000),headers:{Authorization:`Bearer ${token}`,'Accept-Encoding':'identity','Content-Type':'application/json','Idempotency-Key':String((body as {event_id:string}).event_id)},body:JSON.stringify(body)});
  if(!response.ok){await response.body?.cancel();return {status:response.status,accepted:false};}
  const reader=response.body?.getReader();let text='';if(reader)while(true){const {value,done}=await reader.read();if(done)break;text+=new TextDecoder().decode(value);if(text.length>16000){await reader.cancel();throw new Error('Receiver acknowledgement too large.');}}
  let ack;try{ack=JSON.parse(text);}catch{return {status:response.status,accepted:false};}
  const sent=body as {event_id:string;workspace_id:string};
  return {status:response.status,accepted:validAutomationAck(ack,sent)};
 }finally{await dispatcher.destroy();}
}

async function deliver(db:ReturnType<typeof serverDb>,jobId:string){
 const {data:kind}=await db.from('campaign_automation_jobs').select('event_type').eq('id',jobId).maybeSingle();if(kind?.event_type==='internal.preview')return {outcome:'preview_only',accepted:false};
 const lease=crypto.randomUUID();const {data:job,error}=await db.rpc('claim_campaign_automation',{_job_id:jobId,_lease_id:lease});
 if(error)throw error;if(!job)return {outcome:'not_claimed',accepted:false};
 const prefix=job.target==='operator'?'OPERATOR':'PUBLISHING';const endpoint=Deno.env.get(`${prefix}_WEBHOOK_URL`),token=Deno.env.get(`${prefix}_WEBHOOK_TOKEN`);
 const finish=async(patch:Record<string,unknown>)=>{const {error:e}=await db.from('campaign_automation_jobs').update({...patch,lease_id:null,lease_until:null}).eq('id',job.id).eq('lease_id',lease);if(e)throw e;};
 const nextAttempt=new Date(Date.now()+Math.min(86400000,60000*2**Math.min(job.attempts,10))).toISOString();
 if(!endpoint||!token||!receiverAllowed(endpoint,job.target)){await finish({status:'configuration_required',next_attempt_at:nextAttempt,last_error:'Secure receiver URL and token are not configured.'});return {outcome:'configuration_required',accepted:false};}
 try{
  const payload=await payloadFor(db,job.workspace_id);
  if(!sameAutomationContext(job.context_hash,payload.context_hash))return await supersedeAutomationJob(job,(workspaceId:string,eventType:string)=>db.rpc('enqueue_campaign_automation',{_workspace_id:workspaceId,_event_type:eventType}),finish);
  const approvalMatch=/^content\.approved\.([0-9a-f-]{36})\.v([0-9]+)$/.exec(job.event_type);const approved=approvalMatch?payload.deliverables.find(d=>d.id===approvalMatch[1]&&d.version===Number(approvalMatch[2])&&d.approved_version===d.version&&['approved','scheduled'].includes(d.status)):null;if(approvalMatch&&!approved){await finish({status:'failed',attempts:100,last_error:'Approval superseded; no publication authorized.'});return {outcome:'superseded',accepted:false};}
  let http:number|null=null;
  // One bounded call per lease; retries are scheduled, never long serial calls killed by the worker.
  for(let attempt=0;attempt<1;attempt++){
   try{const result=await sendPinned(endpoint,token,{...payload,...(approved?{approval:{deliverable_id:approved.id,version:approved.version,approved_version:approved.approved_version,status:approved.status,workspace_id:payload.workspace_id,client:payload.client,content:approved.content,public_url:approved.public_url}}:{}),event_id:job.id,event_type:job.event_type,context_hash:job.context_hash,...(String(job.event_type).startsWith('content.revision.')?{revision:(()=>{const id=String(job.event_type).split('.')[2];const d=(payload.deliverables||[]).find((x:any)=>x.id===id);return{deliverable_id:id,title:d?.title??null,customer_feedback:d?.customer_feedback??null,version:d?.version??null};})()}:{})});http=result.status;
    if(result.accepted){await finish({status:'delivered',delivered_at:new Date().toISOString(),last_http_status:http,last_error:null});return {outcome:'accepted',accepted:true};}
   }catch{/* Do not log credentials, payloads or provider bodies. */}
  }
  await finish({status:'failed',next_attempt_at:nextAttempt,last_http_status:http,last_error:'Receiver did not acknowledge this event. Review configuration, then retry privately.'});
  return {outcome:'not_acknowledged',accepted:false};
 }catch{await finish({status:'failed',next_attempt_at:nextAttempt,last_error:'Purchase or saved context verification failed; nothing was sent.'});return {outcome:'verification_failed',accepted:false};}
}

Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});if(req.method!=='POST')return json({error:'Method not allowed.'},405);
 try{
  const text=await req.text();if(text.length>12000)return json({error:'Request too large.'},413);const parsed=Body.safeParse(JSON.parse(text));if(!parsed.success)return json({error:'Invalid request.'},400);
  const body=parsed.data,db=serverDb(),token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'').trim();if(!token)return json({error:'Sign in required.'},401);
  let principal:null|Awaited<ReturnType<typeof adminPrincipal>>=null;
  if(body.action==='process'){
   const cron=Deno.env.get('LOVABLE_CRON_SECRET');const {data:runtime}=await db.from('campaign_automation_runtime').select('token').eq('name','dispatcher').maybeSingle();if(!(runtime&&sameHash(token,runtime.token))&&!(cron&&sameHash(token,cron)))return json({error:'Unauthorized.'},401);
  }else{principal=await adminPrincipal(db,token);if(principal.agentKeyId)return json({error:'Interactive administrator access required.'},403);}
  if(body.action==='test_email')return json(await sendCampaignConfirmation(db,body.workspace_id,{test:true}));
  if(body.action==='resume'){
   const payload=await payloadFor(db,body.workspace_id);const eventType=`campaign.sync.${eveningSyncPolicy().date}`;
   await db.from('audit_logs').insert({actor_id:principal?.actorId,actor_type:'user',action:'automation.internal_resume',entity_type:'order',entity_id:body.workspace_id,after_data:{payment_unchanged:true,slots_unchanged:true}});
   const {error:e}=await db.rpc('enqueue_campaign_automation',{_workspace_id:body.workspace_id,_event_type:eventType});if(e)throw e;
   const {data:jobs,error:jobsError}=await db.from('campaign_automation_jobs').select('id').eq('workspace_id',body.workspace_id).eq('event_type',eventType).eq('context_hash',payload.context_hash).neq('status','delivered');if(jobsError)throw jobsError;
   const dispatch=await hostedWork(Promise.all((jobs||[]).map(j=>deliver(db,j.id))));return json({success:true,queued:dispatch.queued,jobs:jobs?.length||0,internal_only:true,payment_unchanged:true});
  }
  if(body.action==='launch_test'){
   const {data:o}=await db.from('orders').select('*').eq('id',body.workspace_id).maybeSingle();if(!o?.automation_test||!genuineAutomationOrder(o))return json({error:'An internal test campaign is required.'},403);
   const {error:e}=await db.from('orders').update({brief_locked_at:o.brief_locked_at||new Date().toISOString()}).eq('id',o.id);if(e)throw e;
   await db.from('audit_logs').insert({actor_id:principal?.actorId,actor_type:'user',action:'automation.test_launch',entity_type:'order',entity_id:o.id});
   await db.rpc('enqueue_campaign_automation',{_workspace_id:o.id,_event_type:'campaign.launched'});const {data:jobs}=await db.from('campaign_automation_jobs').select('id').eq('workspace_id',o.id).eq('event_type','campaign.launched').neq('status','delivered');await Promise.all((jobs||[]).map(j=>deliver(db,j.id)));return json({success:true,payment_unchanged:true});
  }
  if(body.action==='status'){
   const {error:runtimeError}=await db.rpc('activate_campaign_automation_runtime');if(runtimeError)throw runtimeError;
   const {data:jobs,error}=await db.from('campaign_automation_jobs').select('id,workspace_id,target,event_type,status,attempts,last_http_status,last_error,created_at,delivered_at').order('created_at',{ascending:false}).limit(100);if(error)throw error;
   return json({success:true,jobs:jobs||[],receivers:['operator','publishing'].map(target=>{const p=target==='operator'?'OPERATOR':'PUBLISHING';const endpoint=Deno.env.get(`${p}_WEBHOOK_URL`);return {target,configured:Boolean(endpoint&&Deno.env.get(`${p}_WEBHOOK_TOKEN`)&&receiverAllowed(endpoint,target))};})});
  }
  if(body.action==='preview'||body.action==='replay'){
   const payload=await payloadFor(db,body.workspace_id);
   if(body.action==='preview')return json({success:true,internal_only:true,payload});
   const {error:auditError}=await db.from('audit_logs').insert({actor_id:principal?.actorId,actor_type:'user',action:'automation.internal_replay',entity_type:'order',entity_id:body.workspace_id,after_data:{dispatch:body.dispatch,no_payment_created:true}});if(auditError)throw auditError;
   const {error}=await db.rpc('enqueue_campaign_automation',{_workspace_id:body.workspace_id,_event_type:body.dispatch?'campaign.launched':'internal.preview'});if(error)throw error;
   // Internal previews never wake external receivers or generate customer-visible content.
   if(!body.dispatch)await db.from('campaign_automation_jobs').update({status:'configuration_required',last_error:'Internal preview only. No client data was sent.'}).eq('workspace_id',body.workspace_id).eq('event_type','internal.preview');
   if(body.dispatch){const {data:jobs}=await db.from('campaign_automation_jobs').select('id').eq('workspace_id',body.workspace_id).eq('event_type','campaign.launched').eq('context_hash',payload.context_hash).neq('status','delivered');for(const job of jobs||[])await deliver(db,job.id);}
   return json({success:true,workspace_id:body.workspace_id,internal_only:true,payment_unchanged:true});
  }
  if(body.action==='retry'){const {error}=await db.from('audit_logs').insert({actor_id:principal?.actorId,actor_type:'user',action:'automation.retry',entity_type:'campaign_automation_job',entity_id:body.job_id});if(error)throw error;const result=await deliver(db,body.job_id);return json({success:result.accepted,...result,production_completed:false});}
  if(body.action==='create_test'){
   const {data:users}=await db.auth.admin.listUsers({page:1,perPage:1000});const u=users?.users?.find(x=>x.email?.toLowerCase()===body.email.toLowerCase());if(!u)return json({error:'This email has no account yet.'},400);
   const picks=[['Brightlane','https://brightlane.io'],['Quillbase','https://quillbase.app'],['Northdesk','https://northdesk.co'],['Tallyroo','https://tallyroo.com']];const [name,site]=picks[Math.floor(Math.random()*picks.length)];
   if(!principal)return json({error:'Administrator required.'},403);
   const res:any=await runAdminService(db,principal,'activations.create',{user_id:u.id,startup_name:name,website_url:site,pack_code:'growth',environment:'live',request_key:crypto.randomUUID()});
   const wsId=res?.workspace_id||res?.order_id||res?.order?.id||res?.id;if(!wsId)return json({error:'Test workspace could not be created.',detail:res},400);
   await db.from('orders').update({automation_test:true}).eq('id',wsId);await db.from('orders').update({automation_prepared_at:new Date().toISOString()}).eq('id',wsId).is('automation_prepared_at',null);
   await db.from('audit_logs').insert({actor_id:principal?.actorId,actor_type:'user',action:'automation.test_client',entity_type:'order',entity_id:wsId,after_data:{email:body.email,startup:name}});
   // Creating a test never authorizes production; launch_test locks and dispatches it explicitly.
   return json({success:true,workspace_id:wsId,startup:name});
  }
  for(const fn of ['prepare_authorized_campaigns','lock_due_campaigns','ensure_all_standard_directories','reconcile_campaign_automation','enqueue_campaign_continuations']){const {error:e}=await db.rpc(fn);if(e)throw e;}
  const {data:jobs,error}=await db.from('campaign_automation_jobs').select('id,orders!inner(status,brief_locked_at,automation_prepared_at,archived_at)').eq('orders.status','paid').is('orders.archived_at',null).not('orders.brief_locked_at','is',null).not('orders.automation_prepared_at','is',null).neq('event_type','internal.preview').lt('attempts',100).lte('next_attempt_at',new Date().toISOString()).or(`status.eq.pending,status.eq.failed,status.eq.configuration_required,and(status.eq.delivering,lease_until.lt.${new Date().toISOString()})`).order('created_at').limit(10);if(error)throw error;
  const work=Promise.all((jobs||[]).map(job=>deliver(db,job.id))).then(()=>undefined);
  await hostedWork(work);
  return json({success:true,processed:jobs?.length||0});
 }catch(e){const message=e instanceof Error?e.message:'Automation unavailable.';return json({error:message},/Sign in|Unauthorized/.test(message)?401:/Administrator|Interactive/.test(message)?403:400);}
});