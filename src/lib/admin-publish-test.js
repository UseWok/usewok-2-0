import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireUser} from '@/lib/auth-middleware';
import {articleData} from '@/lib/cms-format.server';
import {deliver} from '@/lib/cms-delivery.server';
import {safeUrl} from '@/lib/integrations-verify.server';
import {accessToken} from '@/lib/oauth-providers.server';
import {membership,canManage} from '@/lib/workspace.server';

export const testPublishTargets=['hashnode','wordpress','shopify','wix','webflow','ghost','sanity','builders','linkedin'];
export const testTitle='UseWok publishing test';
export const testText='This is a test from UseWok to confirm the publishing connection. No action is needed.';
export const publishConnectionTest=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({id:z.string().min(1).max(100),provider:z.enum(testPublishTargets),confirmed:z.literal(true),title:z.string().trim().max(200).optional(),body:z.string().trim().max(50000).optional()})).handler(async({context,data})=>{
 const title=data.title||testTitle,text=data.body||testText;
 if(context.user.role!=='admin')throw Error('Administrator access required.');
 const db=context.getBase44().entities;
 const [row]=await db.Integration.filter({id:data.id,provider:data.provider},'-connected_at',1);
 if(!row?.secret)return {message:'Reconnect this destination before publishing.'};
 const member=await membership(context,context.user,row.workspace_id);
 if(!member||!canManage(member.role))return {message:'You must also manage the workspace to publish to this destination.'};
 const id=crypto.randomUUID();
 try{
  if(row.provider==='linkedin'){
   const sub=row.config?.profile?.sub;
   const token=sub&&await accessToken(db,row);
   if(!token||!row.config?.scope?.split(/[,\s]+/).includes('w_member_social'))return {message:'Reconnect LinkedIn with publishing permission.'};
   const response=await fetch('https://api.linkedin.com/v2/ugcPosts',{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json','X-Restli-Protocol-Version':'2.0.0'},body:JSON.stringify({author:`urn:li:person:${sub}`,lifecycleState:'PUBLISHED',specificContent:{'com.linkedin.ugc.ShareContent':{shareCommentary:{text:`${title}\n\n${text}`.slice(0,2900)},shareMediaCategory:'NONE'}},visibility:{'com.linkedin.ugc.MemberNetworkVisibility':'PUBLIC'}}),redirect:'manual',signal:AbortSignal.timeout(18000)});
   if(!response.ok)return {message:`LinkedIn returned ${response.status}. Check the destination and permissions before retrying.`};
   const post=response.headers.get('x-restli-id')||(await response.json().catch(()=>null))?.id;
   return {message:'LinkedIn accepted the test post.',url:/^urn:li:(ugcPost|share):\d+$/.test(post||'')?`https://www.linkedin.com/feed/update/${post}/`:null};
  }
  const url=await deliver(row,articleData({id,title,body:text,keywords:[]}));
  return {message:row.provider==='builders'?'Test article committed. Deploy the synchronized branch to make it public.':'The CMS accepted the test article. Open the destination to confirm it is public.',url:url?safeUrl(url).href:null};
 }catch(e){return {message:e.rejected?`The destination rejected the test${e.status?` (${e.status})`:''}.`:'Delivery was not confirmed. Check the destination before sending another test.'};}
});