import {articleData} from '@/lib/cms-format.server';
import {deliver} from '@/lib/cms-delivery.server';
import {safeUrl} from '@/lib/integrations-verify.server';
import {byId} from '@/lib/integrations-catalog';
import {canManage} from '@/lib/workspace.server';

const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
async function isLive(url,title,bodySample=''){
  try{
    const u=safeUrl(url);
    const res=await fetch(u,{redirect:'manual',headers:{accept:'text/html','cache-control':'no-cache'},signal:AbortSignal.timeout(10000)});
    if([301,302,307,308].includes(res.status)){
      const next=new URL(res.headers.get('location'),u);
      if(next.origin===u.origin&&next.pathname===u.pathname+'/'&&!next.search)return await check(await fetch(next,{redirect:'manual',signal:AbortSignal.timeout(10000)}),title,bodySample);
    }
    return await check(res,title,bodySample);
  }catch{return false;}
}
async function check(res,title,bodySample){
  if(res.status!==200||!res.headers.get('content-type')?.includes('text/html'))return false;
  const stream=res.body.getReader(),decoder=new TextDecoder();let html='';
  while(html.length<1500000){const {value,done}=await stream.read();if(done)break;html+=decoder.decode(value,{stream:true});}
  await stream.cancel();
  const clean=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const expected=normalize(title);
  const titleFound=!!expected&&Array.from(clean.matchAll(/<(title|h1|h2)\b[^>]*>([\s\S]*?)<\/\1>/gi)).some(m=>normalize(m[2].replace(/<[^>]+>|&(?:#\d+|\w+);/g,'')).includes(expected));
  return titleFound&&(!bodySample||normalize(clean.replace(/<[^>]+>|&(?:#\d+|\w+);/g,'')).includes(bodySample));
}

// Called only with membership resolved by the authenticated caller, never a client-supplied role.
export async function publishArticle(context,m,{id,provider,publicUrl,verifyOnly=false}){
  if(!canManage(m.role)||typeof id!=='string'||!id)return {error:'Workspace manager access required.'};
  const e=context.getBase44().asServiceRole.entities,workspace_id=m.workspace.id;
  const [c]=await e.Content.filter({workspace_id,id},'-created_date',1);
  if(!c||c.kind!=='article'||c.is_demo||!c.body?.trim()||!c.title?.trim())return {error:'Choose a non-demo article with a title and body.'};
  let url=c.cms_url,key=c.cms_provider;
  if(verifyOnly){
    if(c.status!=='pending_live')return {error:'No pending delivery.'};
    if(publicUrl && publicUrl!==url){
      const [row]=await e.Integration.filter({workspace_id,provider:key},'-connected_at',1);
      try{
        const candidate=safeUrl(publicUrl),origin=safeUrl(url||row.config.blog||row.config.site||row.config.endpoint);
        if(candidate.hostname.replace(/^www\./,'')!==origin.hostname.replace(/^www\./,'')||candidate.search||candidate.pathname==='/')throw new Error();
        url=candidate.href;
      }catch{return {error:'Enter a public article URL on the connected blog.'};}
    }
  }
  else{
    if(c.status!=='scheduled'||typeof provider!=='string'||byId(provider)?.group!=='cms')return {error:'Approve the article and choose a connected blog first.'};
    const [row]=await e.Integration.filter({workspace_id,provider},'-connected_at',1);
    if(!row?.secret||(!['wordpress','ghost','webhook','framer'].includes(provider)&&!row.config?.blog)||(provider==='framer'&&!row.config?.endpoint))return {error:'Reconnect the blog with its publication details.'};
    let article;
    try{article=articleData(c);}catch{return {error:'Verify that article images and links use public HTTPS addresses.'};}
    const lock=await e.Content.updateMany({id,workspace_id,status:'scheduled'},{$set:{status:'pending_live',cms_provider:provider,cms_url:''}});
    if(lock.updated!==1)return {error:'Delivery already started. Refresh the article.'};
    key=provider;
    try{
      url=safeUrl(await deliver(row,article)).href;
      await e.Content.update(id,{cms_url:url});
    }catch(err){
      if(err.rejected){
        await e.Content.update(id,{status:'scheduled',cms_provider:''});
        if(provider==='hashnode'&&err.hashnodePlan)return {error:err.message};
        const reason=provider==='wix'&&err.status===413?'Reduce the formatted draft to under 400 KB.':err.status===401?'Reconnect with a current token.':err.status===403?(provider==='builders'?'Grant Contents: Read and write, check organization approval and branch rules.':'Check write permissions for this destination.'):err.status===429?'Rate limit reached. Wait before trying again.':provider==='builders' && [409,422].includes(err.status)?'Check for an existing Markdown file with this slug and branch protection rules.':'Check required fields, author, schema and images.';
        return {error:`${byId(provider).name} rejected the article${err.status?' ('+err.status+')':''}. ${reason}`};
      }
      if(err.status>=500)return {notice:`${byId(provider).name} returned ${err.status}. Delivery is unconfirmed, not a credential failure. Check the destination before sending again.`};
      return {notice:'Awaiting publication. Delivery is unconfirmed. Check the CMS before resending.'};
    }
  }
  if(!url)return {notice:'No article URL was returned. Check the CMS delivery before retrying.'};
  let bodySample='';
  if(key==='hashnode'){
    try {
      const paragraph=articleData(c).html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1]||'';
      bodySample=normalize(paragraph.replace(/<[^>]+>|&(?:#\d+|\w+);/g,'').trim().split(/\s+/).slice(0,12).join(' '));
    } catch {/* The saved URL can still be checked if article formatting has changed. */}
  }
  if(!await isLive(url,c.title,bodySample))return {notice:key==='builders'?'Markdown committed. Republish your site, then choose Check live URL.':'Awaiting publication. Choose Check live URL once the article is public.'};
  const match={workspace_id,content_id:id,canonical:true};
  const [old]=await e.Publication.filter(match,'-created_date',1);
  const now=new Date().toISOString(),data={...match,platform:key,url,status:'live',published_at:now,is_demo:false};
  if(old)await e.Publication.update(old.id,data);else await e.Publication.create(data);
  await e.Content.update(id,{status:'published',cms_url:url,primary_platform:key,published_at:now});
  return {notice:'Published. The public article URL has been verified.'};
}