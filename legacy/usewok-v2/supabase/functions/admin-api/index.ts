import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { adminPrincipal,runAdminService,serverDb } from '../_shared/admin-service.ts';
const headers={...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 if(req.method!=='POST')return json({error:'Method not allowed.'},405);
 try {
  const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'').trim();
  if(!token)return json({error:'Sign in to continue.'},401);
  if(Number(req.headers.get('content-length')||0)>65000)return json({error:'Request too large.'},413);
  const text=await req.text(); if(text.length>65000)return json({error:'Request too large.'},413);
  const body=JSON.parse(text); if(!body || typeof body.action!=='string' || Object.keys(body).some(k=>!['action','input'].includes(k)))return json({error:'Invalid request.'},400);
  const db=serverDb(),principal=await adminPrincipal(db,token);
  const result=await runAdminService(db,principal,body.action,body.input||{});
  return json({success:true,result});
 }catch(e){
  const error=e instanceof Error?e.message:'Administrative action failed.';
  const status=/Unauthorized|Sign in/.test(error)?401:/Administrator|authorized/.test(error)?403:/changed|conflict|available/.test(error)?409:400;
  return json({error},status);
 }
});
