import {createClient} from 'npm:@supabase/supabase-js@2';
import {corsHeaders} from 'npm:@supabase/supabase-js@2/cors';
import {publicPublicationUrl} from '../_shared/publication-evidence.js';
import {safeDirectoryFetch} from '../_shared/directory-fetch.ts';
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});if(req.method!=='POST')return json({error:'Method not allowed'},405);
 const secret=Deno.env.get('PUBLISHING_WEBHOOK_TOKEN');const signature=req.headers.get('X-Directive-Signature')?.replace(/^sha256=/,'');if(!secret||!signature)return json({error:'Unauthorized'},401);
 const raw=await req.text();if(raw.length>64000)return json({error:'Payload too large'},413);
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const expected=Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(raw))),b=>b.toString(16).padStart(2,'0')).join('');
 if(expected.length!==signature.length||Array.from(expected).reduce((n,c,i)=>n|(c.charCodeAt(0)^signature.charCodeAt(i)),0))return json({error:'Invalid signature'},401);
 try{
 const b=JSON.parse(raw);if(!/^[0-9a-f-]{36}$/i.test(b.directive_id)||!['published','partial','failed'].includes(b.status))return json({error:'Invalid callback'},400);
 const db=createClient(Deno.env.get('SUPABASE_URL')||'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'');const {data:d}=await db.from('publishing_directives').select('*').eq('id',b.directive_id).maybeSingle();if(!d)return json({error:'Unknown directive'},404);
 if(d.state==='published')return json({success:true,duplicate:true});
 const urls=b.details?.published_urls||[];if(b.status!=='failed'){if(!Array.isArray(urls)||!urls.length||urls.some(u=>!publicPublicationUrl(u)))return json({error:'Public evidence required'},422);for(const u of urls)await safeDirectoryFetch(u);}
 const {data:item}=await db.from('brand_studio_items').select('revision').eq('id',d.studio_item_id).eq('user_id',d.user_id).maybeSingle();if(item?.revision!==d.version)return json({error:'Superseded content version; current work unchanged'},409);
 await db.from('publishing_directives').update({state:b.status,public_url:urls[0]||null,error_message:b.error?.message||null,updated_at:new Date().toISOString()}).eq('id',d.id).neq('state','published');
 if(b.status==='published')await db.from('brand_studio_items').update({status:'published',public_url:urls[0],published_at:new Date().toISOString()}).eq('id',d.studio_item_id).eq('revision',d.version);
 return json({success:true});
 }catch(e){return json({error:e instanceof Error?e.message:'Callback unavailable'},422);}
});