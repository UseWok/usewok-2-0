import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { directoryDocument } from '../_shared/directory-document.ts';
const fields='id,slug,name,website_url,domain,tagline,description,category,logo_url,image_url,published_at,updated_at,details';
Deno.serve(async(req)=>{
  if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
  if(req.method!=='GET')return new Response('Method not allowed',{status:405,headers:corsHeaders});
  const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!url||!key)return new Response('Directory unavailable',{status:503,headers:corsHeaders});
  const db=createClient(url,key,{auth:{persistSession:false}});
  const path=new URL(req.url).pathname.split('/client-directory')[1]||'';
  const media=path.match(/^\/media\/([a-z0-9-]+)\/(logo|image)$/);
  if(media){
    const {data:listing}=await db.from('client_directory_listings').select('slug,logo_url,image_url').eq('slug',media[1]).eq('status','published').lte('published_at',new Date().toISOString()).maybeSingle();
    if(!listing || !(media[2]==='logo'?listing.logo_url:listing.image_url))return new Response('Not found',{status:404,headers:corsHeaders});
    const {data:files,error}=await db.storage.from('client-directory-media').list(listing.slug,{search:`${media[2]}.`,limit:5});
    const file=files?.find((f)=>new RegExp(`^${media[2]}\\.(png|jpg|webp|ico)$`).test(f.name));
    if(error||!file)return new Response('Not found',{status:404,headers:corsHeaders});
    const {data,error:downloadError}=await db.storage.from('client-directory-media').download(`${listing.slug}/${file.name}`);
    if(downloadError||!data)return new Response('Not found',{status:404,headers:corsHeaders});
    return new Response(data,{headers:{...corsHeaders,'Content-Type':data.type,'X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=3600'}});
  }
  const slug=path.replace(/^\/html\/?/,'').replace(/^\//,'');
  if(slug && !/^[a-z0-9][a-z0-9-]{0,250}$/.test(slug))return new Response('Not found',{status:404,headers:corsHeaders});
  let query=db.from('client_directory_listings').select(fields).eq('status','published').lte('published_at',new Date().toISOString()).order('published_at',{ascending:false}).limit(1000);
  if(slug)query=query.eq('slug',slug);
  const {data,error}=await query;
  if(error)return new Response('Directory unavailable',{status:503,headers:corsHeaders});
  if(slug&&!data?.length)return new Response('Not found',{status:404,headers:corsHeaders});
  const html=path.startsWith('/html')||req.headers.get('Accept')?.includes('text/html');
  return new Response(html?directoryDocument(data||[],slug?data?.[0]:null):JSON.stringify(slug?{listing:data?.[0]}:{listings:data||[]}),{headers:{...corsHeaders,'Content-Type':html?'text/html; charset=utf-8':'application/json','Cache-Control':'public,max-age=60','X-Content-Type-Options':'nosniff'}});
});