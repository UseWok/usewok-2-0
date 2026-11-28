import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { serverDb,sha256 } from '../_shared/admin-service.ts';
import {sendCampaignConfirmation} from '../_shared/campaign-confirmation.ts';
import {kickPlanSession} from '../_shared/plan-session.ts';
const headers={...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const Body=z.discriminatedUnion('action',[
 z.object({action:z.literal('verify'),code:z.string().min(1).max(80)}).strict(),
 z.object({action:z.literal('context'),context:z.string().regex(/^[a-f0-9]{64}$/)}).strict(),
 z.object({action:z.literal('redeem'),context:z.string().regex(/^[a-f0-9]{64}$/)}).strict(),
]);
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return json({error:'Method not allowed.'},405);
 try{
  const parsed=Body.safeParse(await req.json()); if(!parsed.success)return json({error:'Invalid invitation request.'},400);
  const body=parsed.data,db=serverDb();
  if(body.action==='verify'){
   const context=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
   const ip=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
   const {data,error}=await db.rpc('invitation_check',{_code_hash:await sha256(body.code.trim().toUpperCase()),_token_hash:await sha256(context),_rate_key:await sha256(ip)});
   if(error)return json({error:'Invitation verification unavailable.'},503);
   if(data.error)return json({error:data.error},data.status);
   return json({...data,context});
  }
  const tokenHash=await sha256(body.context);
  if(body.action==='context'){
   const {data:c}=await db.from('workspace_invitation_contexts').select('invitation_id').eq('token_hash',tokenHash).gt('expires_at',new Date().toISOString()).maybeSingle();
   if(!c)return json({error:'Invitation expired. Enter your code again.'},404);
   const {data:i}=await db.from('workspace_invitation_codes').select('startup_name,pack_code,status').eq('id',c.invitation_id).maybeSingle();
   return i && i.status!=='revoked'?json(i):json({error:'Invitation is no longer available.'},404);
  }
  const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'').trim();
  if(!token)return json({error:'Sign in to redeem your invitation.'},401);
  const {data:auth,error:authError}=await db.auth.getUser(token);
  if(authError || !auth.user)return json({error:'Your session has expired.'},401);
  const {data,error}=await db.rpc('redeem_workspace_invitation',{_token_hash:tokenHash,_user_id:auth.user.id});
  if(error)return json({error:error.message},409);
  const {error:prepareError}=await db.rpc('prepare_authorized_campaigns');if(prepareError)throw prepareError;
  if(data?.workspace_id)await sendCampaignConfirmation(db,data.workspace_id);
  if(data?.workspace_id&&!data?.reused)await kickPlanSession(db,data.workspace_id);
  return json(data);
 }catch{return json({error:'Invitation could not be processed.'},400);}
});
