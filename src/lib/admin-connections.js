import {createServerFn} from '@tanstack/react-start';
import {requireUser} from '@/lib/auth-middleware';
import {z} from 'zod';
import {byId} from '@/lib/integrations-catalog';
import {verifyHashnode} from '@/lib/hashnode-publish.server';
export const checkHashnode=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({publicationId:z.string().trim().min(1).max(600),token:z.string().trim().min(1).max(6000)})).handler(async({context,data})=>{
 admin(context);
 try{const row=await verifyHashnode(data);return {account:row.account,blog:row.config.blog};}catch(e){return {error:e.message};}
});
const input=z.object({provider:z.string().max(50).refine(id=>!!byId(id))});
function admin(context){if(context.user.role!=='admin')throw new Error('Administrator access required.');return context.getBase44().entities;}
export const connections=createServerFn({method:'GET'}).middleware([requireUser]).validator(input.extend({cursor:z.string().max(2000).optional()})).handler(async({context,data})=>{
 const db=admin(context),page=await db.Integration.filter({provider:data.provider},{sort:'-connected_at',limit:25,cursor:data.cursor});
 const ids=page.items.map(r=>r.workspace_id);
 const names=ids.length?await db.Workspace.filter({id:{$in:ids}},'name',25):[];
 return {next:page.next_cursor||null,items:page.items.map(({id,account,workspace_id,connected_at})=>({id,account,workspace:names.find(w=>w.id===workspace_id)?.name||workspace_id,connected_at}))};
});
export const testableCms=['hashnode','wordpress','shopify','wix','webflow','ghost','sanity','builders'];
export const testCmsConnection=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({provider:z.string().refine(id=>testableCms.includes(id)),id:z.string().min(1).max(100)})).handler(async({context,data})=>{
 const db=admin(context),[row]=await db.Integration.filter({id:data.id,provider:data.provider},'-connected_at',1);
 if(!row?.secret)return {ok:false,message:'No saved credentials for this connection.'};
 const {VERIFY}=await import('@/lib/integrations-verify.server');
 const credentials={hashnode:'token',wordpress:'password',shopify:'token',wix:'key',webflow:'token',ghost:'key',sanity:'token',builders:'token'};
 try{
  const config={...row.config};
  if(data.provider==='shopify')config.blogId=String(config.blogId||'').replace(/^gid:\/\/shopify\/Blog\//,'');
  const result=await VERIFY[data.provider]({...config,[credentials[data.provider]]:row.secret});
  return result?.account?{ok:true,message:'Connection verified. Nothing was published.'}:{ok:false,message:'Review the saved CMS configuration.'};
 }catch{return {ok:false,message:'The CMS could not verify this connection. Check its credentials and permissions.'};}
});
export const disconnect=createServerFn({method:'POST'}).middleware([requireUser]).validator(input.extend({id:z.string().min(1).max(100)})).handler(async({context,data})=>{
 const db=admin(context);await db.Integration.deleteMany({id:data.id,provider:data.provider});return {ok:true};
});