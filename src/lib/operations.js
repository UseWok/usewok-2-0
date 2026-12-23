import {createServerFn} from '@tanstack/react-start';
import {requireUser} from '@/lib/auth-middleware';
import {z} from 'zod';
import {slots,efforts} from '@/lib/operation-slots';
import {templates,directoryCatalog,directorySlot,archiveFor} from '@/lib/operation-templates.server';
import {listModels} from '@/lib/cheaper.server';
import {checkFor} from '@/lib/ai-connect.server';
import {profiles} from '@/lib/operation-events.server';
import {runPreview,managedWorkspace} from '@/lib/operation-run.server';
import {safeUrl} from '@/lib/integrations-verify.server';

function admin(context){if(context.user.role!=='admin')throw Error('Administrator access required.');return context.getBase44().entities;}
const slot=z.enum(Object.keys(slots)),revision=z.string().max(80),workspace=z.string().max(80);
export const readDirectories=createServerFn({method:'GET'}).middleware([requireUser]).handler(async({context})=>{
 const rows=await directoryCatalog(admin(context));
 return rows.map(row=>{const src=archiveFor(row.name);return {...row,original:src.current_catalog.prompt_template,snapshots:src.submission_snapshots||[],baselines:src.execution_baselines||[]}});
});
export const configureDirectory=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({name:z.string().max(150),enabled:z.boolean(),instructions:z.string().trim().min(1).max(18000),revision})).handler(async({context,data})=>{
 const db=admin(context),src=archiveFor(data.name);
 if(!src)throw Error('Unknown directory.');
 const slot=directorySlot(data.name),[row]=await db.OperationProfile.filter({slot},'-updated_date',1);
 if((row?.updated_date||'')!==data.revision)throw Error('Directory settings changed. Refresh before saving.');
 const fields={slot,enabled:data.enabled,instructions:data.instructions===src.current_catalog.prompt_template?'':data.instructions};
 if(row)await db.OperationProfile.update(row.id,fields);else await db.OperationProfile.create(fields);
 return {saved:true};
});
const profile=z.object({slot,revision,connection_id:z.string().max(80).default(''),model:z.string().min(1).max(180),effort:z.enum(efforts),enabled:z.boolean(),memory:z.string().max(6000),search_context:z.string().max(3000),instructions:z.string().max(18000)});
export const loadModelCatalog=createServerFn({method:'GET'}).middleware([requireUser]).handler(async({context})=>{admin(context);return listModels()});
export const loadOperations=createServerFn({method:'GET'}).middleware([requireUser]).handler(async({context})=>{
 const db=admin(context),keys=Object.keys(slots);
 const [settings,links,events]=await Promise.all([profiles(db,keys),db.WorkspaceMember.filter({user_id:context.user.id,role:{$in:['admin','owner']}},'created_date',200),db.OperationEvent.list('-created_date',15)]);
 const workspaces=links.length?await db.Workspace.filter({id:{$in:links.map(m=>m.workspace_id)}},'name',200):[];
 return {settings,templates,directories:await directoryCatalog(db),events,workspaces:workspaces.map(({id,name})=>({id,name}))};
});
export const saveOperation=createServerFn({method:'POST'}).middleware([requireUser]).validator(profile).handler(async({context,data})=>{
 const db=admin(context),{revision,...values}=data;
 const current=(await profiles(db,[data.slot]))[data.slot];
 if((current.updated_date||'')!==revision)return {error:'Settings changed. Reload to see the latest version.'};
 if(values.enabled&&(!current.enabled||values.model!==current.model||values.effort!==current.effort||values.connection_id!==(current.connection_id||'')))await checkFor(db,values);
 const saved=current.id?await db.OperationProfile.update(current.id,values):await db.OperationProfile.create(values);
 return {saved};
});
export const previewOperation=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({slot,revision,workspace,directory:z.string().max(150),directoryRevision:revision,imageRevisions:z.array(revision).max(3),brief:z.string().trim().min(1).max(5000),query:z.string().trim().max(1500)})).handler(async({context,data})=>{
 admin(context);
 try{return await runPreview(context,data);}catch(e){return {error:e instanceof SyntaxError?'The model did not return valid JSON. No draft was saved.':e.name==='TimeoutError'?'Provider timed out. Check the event log before retrying.':e.message.slice(0,280)};}
});
export const storeDraft=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({workspace,slot:z.enum(['article','post']),title:z.string().trim().min(1).max(200),sections:z.array(z.string().trim().min(1).max(24000)).min(1).max(3),urls:z.array(z.string().max(3000)).min(1).max(3)})).handler(async({context,data})=>{
 const db=admin(context),ws=await managedWorkspace(context,data.workspace),n=data.slot==='article'?3:1;
 if(data.sections.length!==n||data.urls.length!==n||data.sections.some(s=>/!\[|<img\b/i.test(s)))throw Error('Invalid draft structure.');
 const urls=data.urls.map(u=>safeUrl(u).href.replace(/\)/g,'%29'));
 const body=data.sections.map((s,i)=>i?`![Illustration ${i}](${urls[i]})\n\n${s}`:s).join('\n\n');
 const item=await db.Content.create({workspace_id:ws.id,title:data.title,kind:data.slot,status:'in_review',body,image_url:urls[0],is_demo:false});return {id:item.id};
});