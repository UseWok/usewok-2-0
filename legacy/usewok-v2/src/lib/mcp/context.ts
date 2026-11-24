import {defineTool,type ToolContext} from '@lovable.dev/mcp-js';
import {runtimeUrl,supabaseForUser} from './supabase';
export interface AdminContext{readonly admin:boolean}
export const defineAdminTool=defineTool.withAppContext<AdminContext>();
export async function administrativeCall(ctx:ToolContext,action:string,input:unknown){
 if(!ctx.isAuthenticated())return {content:[{type:'text' as const,text:'Authentication required.'}],isError:true};
 const db=supabaseForUser(ctx);
 const {data:admin,error}=await db.rpc('has_role',{_user_id:ctx.getUserId(),_role:'admin'});
 if(error||!admin)return {content:[{type:'text' as const,text:'Administrator access required.'}],isError:true};
 if(action==='campaign.postpone'||action==='campaign.pause'){
  const values=input as {order_id:string;deadline?:string;until?:string|null};
  const {data,error:failure}=action==='campaign.postpone'
   ? await db.rpc('admin_postpone_campaign',{_order_id:values.order_id,_deadline:values.deadline})
   : await db.rpc('admin_pause_campaign',{_order_id:values.order_id,_until:values.until});
  return failure ? {content:[{type:'text' as const,text:failure.message}],isError:true}
   : {content:[{type:'text' as const,text:JSON.stringify(data)}]};
 }
 const response=await fetch(`${runtimeUrl()}/functions/v1/admin-api`,{method:'POST',headers:{Authorization:`Bearer ${ctx.getToken()}`,'Content-Type':'application/json'},body:JSON.stringify({action,input}),signal:ctx.signal});
 const body=await response.json();
 if(!response.ok)return {content:[{type:'text' as const,text:body.error||'Administrative action failed.'}],isError:true};
 return {content:[{type:'text' as const,text:JSON.stringify(body.result)}]};
}
/** Admin custom blogs: same custom-blog service and admin check as the Admin → Custom blogs screen. */
export async function customBlogCall(ctx:ToolContext,body:Record<string,unknown>){
 if(!ctx.isAuthenticated()||!ctx.getToken())return {content:[{type:'text' as const,text:'Authentication required. Reconnect UseWok and sign in with the administrator account.'}],isError:true};
 const response=await fetch(`${runtimeUrl()}/functions/v1/custom-blog`,{method:'POST',headers:{Authorization:`Bearer ${ctx.getToken()}`,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctx.signal});
 const data=await response.json().catch(()=>({error:'Unreadable response.'}));
 if(!response.ok){const fields=data.fields?` Fields: ${JSON.stringify(data.fields)}`:'';return {content:[{type:'text' as const,text:`${data.error||'Custom blog action failed.'}${data.field?` (field: ${data.field})`:''}${fields}`}],isError:true};}
 return {content:[{type:'text' as const,text:JSON.stringify(data)}]};
}
