import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireUser} from '@/lib/auth-middleware';
import {collect,shape} from '@/lib/live-scan.server';
import {measure} from '@/lib/visibility-providers.server';

function access(context){
 if(context.user.role!=='admin')throw Error('Administrator access required.');
 return {db:context.getBase44().entities.LiveScan,user_id:`probe:${context.user.id}`};
}
function report(run){
 return {...shape(run),country:run.runs?.chatgpt?.country,details:Object.fromEntries(Object.entries(run.runs||{}).map(([key,r])=>[key,{model:r.model||null,charged:r.charged??null}]))};
}
export const measurePrompt=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({plan:z.enum(['starter','pro','business']),prompt:z.string().max(1200).refine(x=>!!x.trim()),domain:z.string().trim().toLowerCase().max(180).regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/),brand:z.string().trim().min(1).max(80),lang:z.enum(['en','fr','de','es','it','pt','nl']),country:z.string().regex(/^[A-Z]{2}$/),confirmed:z.literal(true)})).handler(async({context,data})=>{
 const {db,user_id}=access(context);
 if(await db.count({user_id,created_date:{$gte:new Date(Date.now()-3600000).toISOString()}})>=6)throw Error('Six checks per hour allowed.');
 const run=await db.create({user_id,url:`https://${data.domain}`,brand:data.brand,domain:data.domain,lang:data.lang,prompts:[data.prompt],status:'running',runs:{},answers:[]});
 const patch=await measure(data);
 await db.update(run.id,patch);
 return report({...run,...patch});
});
export const refreshMeasurement=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({id:z.string().min(1).max(80)})).handler(async({context,data})=>{
 const {db,user_id}=access(context),run=await db.get(data.id);
 if(run.user_id!==user_id)throw Error('Check not found.');
 const patch=run.status==='running'?await collect(run):null;
 if(patch)await db.update(run.id,patch);
 return report({...run,...patch});
});