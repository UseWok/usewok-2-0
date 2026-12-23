// Tab-local, read-only workspace demonstration. No changes to stored accounts or metrics.
export const previewMode=`<script>(function(){
 if(new URLSearchParams(location.search).get('demo')!=='1')return;
 const send=window.fetch.bind(window);
 window.fetch=function(resource,options){
  const u=new URL(resource instanceof Request?resource.url:resource,location.href);
  if(u.origin!==location.origin||!u.pathname.startsWith('/api/'))return send(resource,options);
  const method=(options?.method||resource.method||'GET').toUpperCase();
  if(!['GET','HEAD'].includes(method)&&!['/api/access','/api/account/sessions'].includes(u.pathname))return Promise.resolve(Response.json({error:'Read-only demo. Exit demo to make changes.'},{status:403}));
  const headers=new Headers(options?.headers||resource.headers);headers.set('x-usewok-preview','1');
  const response=send(resource,{...options,headers,cache:'no-store'});
  if(u.pathname==='/api/access')response.then(async r=>{
    if(!r.ok)return;
    const account=await r.clone().json();
    if(account.user?.role!=='admin'){const url=new URL(location.href);url.searchParams.delete('demo');location.replace(url);}
  });
  return response;
 };
 document.addEventListener('DOMContentLoaded',function(){
  const button=document.createElement('button');button.textContent='Demo · Exit';button.type='button';button.setAttribute('aria-label','Exit read-only demonstration');
  button.style.cssText='position:fixed;z-index:2147483646;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));border:1px solid var(--border);border-radius:12px;padding:9px 14px;background:var(--foreground);color:var(--background);font-size:13px;font-weight:600';
  button.onclick=()=>{const u=new URL(location.href);u.searchParams.delete('demo');u.searchParams.delete('folder');location.replace(u)};document.body.append(button);
 },{once:true});
})();</script>`;