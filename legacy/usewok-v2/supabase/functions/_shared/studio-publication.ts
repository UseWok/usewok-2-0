import {publicPublicationUrl} from './publication-evidence.js';
import {safeDirectoryFetch} from './directory-fetch.ts';

export async function publishStudio(db:any,userId:string,item:any,input:any,brand:any,scope:string){
 if(!item||item.user_id!==userId||item.revision!==input.revision)throw new Error('Reopen the current article version before publishing.');
 if(!['ready','scheduled','published'].includes(item.status)||item.body.trim().length<20)throw new Error('Generate and save the final content before publication.');
 const platform=input.platform;
 if(item.kind==='post'&&!['x','linkedin','mastodon'].includes(platform)||item.kind==='article'&&!['blog','medium','hashnode'].includes(platform))throw new Error('Choose a destination matching this content type.');
 const token=Deno.env.get('PUBLISHING_WEBHOOK_TOKEN');if(!token)throw new Error('Publishing Control is not configured. Nothing was published.');
 const {data:blog}=await db.from('brand_studio_blogs').select('*').eq('scope_key',scope).eq('user_id',userId).maybeSingle();
 if(platform==='blog'&&blog?.configuration_status!=='verified')throw new Error('Verify this brand’s public HTTPS blog first. No main-blog fallback is allowed.');
 if(platform==='blog')throw new Error('Publishing Control has not confirmed the isolated blog destination contract. No request was sent to the main UseWok blog.');
 let {data:directive}=await db.from('publishing_directives').select('*').eq('studio_item_id',item.id).eq('version',item.revision).eq('platform',platform).maybeSingle();
 if(directive)return {directive,duplicate:true,item};
 const id=crypto.randomUUID();
 const payload={directive_id:id,action:input.scheduled_at?'schedule':'publish_now',...(input.scheduled_at?{scheduled_at:input.scheduled_at}:{}),platform,deliverable_id:item.id,repost:false,version:item.revision,client:{name:brand?.name,domain:brand?.website_url?new URL(brand.website_url).hostname:'',timezone:'Europe/Paris'},content:{title:item.title,body_markdown:item.body,tags:item.seo?.tags||[],images:item.seo?.image?[item.seo.image]:[],canonical_url:input.canonical_url||'',content_type:item.kind},...(platform==='blog'?{blog:{base_url:blog.public_base_url,subdomain:blog.subdomain,studio_blog_id:blog.id,require_client_isolation:true}}:{}),callback:{url:`${Deno.env.get('SUPABASE_URL')}/functions/v1/publishing-callback`}};
 const inserted=await db.from('publishing_directives').insert({id,user_id:userId,studio_item_id:item.id,version:item.revision,platform,payload}).select('*').single();
 if(inserted.error){if(inserted.error.code==='23505')return {duplicate:true,item};throw inserted.error;}
 directive=inserted.data;
 try{
  const res=await fetch('https://pub-flow-core.base44.app/functions/publishDirective',{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({...payload,callback:{...payload.callback,secret:token}})});
  const data=await res.json().catch(()=>null);if(!res.ok||data?.ok===false||data?.status==='failed')throw new Error(`Publishing Control [${res.status}]: ${typeof data?.error==='string'?data.error:data?.error?.message||'Publication refused'}`);
  let state=data?.status,publicUrl=null;
  if(state==='published'){publicUrl=data.publication_url||data.published_urls?.[0];if(!publicPublicationUrl(publicUrl))throw new Error('Publishing Control returned no stable public URL.');await safeDirectoryFetch(publicUrl);}
  if(!['scheduled','published','publishing'].includes(state))throw new Error('Publishing Control returned an unrecognized outcome.');
  const patch={state,public_url:publicUrl,remote_content_id:data.content_id||null,updated_at:new Date().toISOString()};await db.from('publishing_directives').update(patch).eq('id',id).neq('state','published');
  if(state==='published'||state==='scheduled'){const update={status:state,...(publicUrl?{public_url:publicUrl,published_at:new Date().toISOString()}:{} )};const saved=await db.from('brand_studio_items').update(update).eq('id',item.id).eq('revision',item.revision).select('*').maybeSingle();item=saved.data||item;}
  return {directive:{...directive,...patch},item};
 }catch(e){const message=e instanceof Error?e.message:'Publication outcome unknown. Do not resend blindly.';await db.from('publishing_directives').update({state:'blocked',error_message:message}).eq('id',id);throw new Error(message);}
}