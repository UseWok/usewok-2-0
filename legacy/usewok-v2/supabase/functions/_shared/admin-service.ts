import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3.25.76';
import { sameHash, ADMIN_SCOPES } from './agent-access.js';
import { normalizeClientWebsite } from './provisioning-rules.js';
import { validCustomQuantities } from './custom-pack.js';
import { kickPlanSession } from './plan-session.ts';

export { ADMIN_SCOPES };
const id = z.string().uuid();
const site = z.string().max(500).refine(v => !v || Boolean(normalizeClientWebsite(v)), 'A public website URL is required').optional();
const pack = z.enum(['growth','allin','bundle','plan_starter','plan_growth','plan_scale','plan_custom']);
const offset = z.number().int().min(0).max(100000).optional();
const schemas: Record<string,z.ZodTypeAny> = {
 'invitations.list': z.object({offset}).strict(),
 'invitations.get': z.object({id}).strict(),
 'invitations.create': z.object({startup_name:z.string().trim().min(1).max(120),website_url:site,pack_code:pack,environment:z.enum(['sandbox','live']).optional(),custom_quantities:z.record(z.number()).refine(validCustomQuantities).optional()}).strict(),
 'invitations.update': z.object({id,startup_name:z.string().trim().min(1).max(120).optional(),website_url:site,pack_code:pack.optional(),status:z.enum(['active','revoked']).optional(),custom_quantities:z.record(z.number()).refine(validCustomQuantities).optional()}).strict(),
 'activations.create': z.object({user_id:id,startup_name:z.string().trim().min(1).max(120),website_url:site,pack_code:pack,environment:z.enum(['sandbox','live']).optional(),custom_quantities:z.record(z.number()).refine(validCustomQuantities).optional(),request_key:z.string().uuid()}).strict(),
 'startups.list': z.object({offset}).strict(),
 'startups.get': z.object({id}).strict(),
 'workspaces.get': z.object({id}).strict(),
 'startups.update': z.object({id,updated_at:z.string(),name:z.string().trim().min(1).max(120).optional(),website_url:site,answers:z.record(z.unknown()).optional()}).strict(),
 'docs.list':z.object({}).strict(),
 'docs.save':z.object({slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),title:z.string().trim().min(1).max(160),content:z.string().max(40000),revision:z.number().int().min(0).optional()}).strict(),
 'docs.publish':z.object({id,revision:z.number().int().min(1)}).strict(),
 'docs.delete':z.object({id,revision:z.number().int().min(1)}).strict(),
 'docs.read':z.object({slug:z.string().max(100)}).strict(),
 'docs.edit':z.object({slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),title:z.string().trim().min(1).max(160).optional(),edits:z.array(z.union([
  z.object({find:z.string().min(1).max(20000),replace:z.string().max(40000),all:z.boolean().optional()}).strict(),
  z.object({append:z.string().min(1).max(40000)}).strict(),
  z.object({prepend:z.string().min(1).max(40000)}).strict(),
  z.object({replace_section:z.string().min(1).max(200),content:z.string().max(40000)}).strict(),
 ])).min(1).max(50)}).strict(),
 'docs.reorder':z.object({order:z.array(z.object({id}).strict()).min(1).max(200)}).strict(),
};
export async function sha256(value:string) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join(''); }
export function serverDb() {
 const url=Deno.env.get('SUPABASE_URL'), key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if (!url || !key) throw new Error('Administrative service unavailable.');
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export async function adminPrincipal(db:ReturnType<typeof serverDb>,token:string) {
 if(token.startsWith('uwk_')) {
  const {data:k,error}=await db.from('agent_api_keys').select('id,created_by,key_hash,scopes,expires_at,revoked_at').eq('key_prefix',token.slice(0,20)).maybeSingle();
  if(error || !k || k.revoked_at || (k.expires_at && Date.parse(k.expires_at)<=Date.now()) || !sameHash(await sha256(token),k.key_hash) || !k.scopes.some((s:string)=>ADMIN_SCOPES.includes(s))) throw new Error('Unauthorized administrative credential.');
  return {actorId:k.created_by,agentKeyId:k.id};
 }
 const {data,error}=await db.auth.getUser(token);
 if(error || !data.user) throw new Error('Sign in to continue.');
 const {data:admin,error:roleError}=await db.rpc('has_role',{_user_id:data.user.id,_role:'admin'});
 if(roleError || !admin) throw new Error('Administrator access required.');
 return {actorId:data.user.id,agentKeyId:null};
}
export async function runAdminService(db:ReturnType<typeof serverDb>, principal:{actorId:string;agentKeyId:string|null}, action:string,input:unknown) {
 if(action==='help') return {actions:Object.fromEntries(Object.keys(schemas).map(a=>[a,fieldsOf(a)]))};
 const schema=schemas[action]; if(!schema) throw new Error(`Unknown action "${action}". Available actions: ${Object.keys(schemas).join(', ')}, help.`);
 const prepared=normalizeInput(action,input);
 if((action==='docs.publish'||action==='docs.delete')&&(!prepared.id||prepared.revision===undefined)) await resolveDocTarget(db,principal,prepared);
 const parsed=schema.safeParse(prepared); if(!parsed.success) throw new Error(explainInvalid(action,parsed.error));
 const clean:any={...parsed.data};
 if(action==='docs.read'||action==='docs.edit'||(action==='docs.save'&&clean.revision===undefined)) return docsComposite(db,principal,action,clean);
 if(clean.website_url) clean.website_url=normalizeClientWebsite(clean.website_url);
 const {data,error}=await db.rpc('workspace_admin_service',{_action:action,_input:clean,_actor_id:principal.actorId,_agent_key_id:principal.agentKeyId});
 if(error) throw new Error(error.message);
 // A plan or custom pack with sessions / a one-time scan starts its first scan the moment it is activated.
 if(action==='activations.create'&&data?.workspace_id&&!data?.reused) await kickPlanSession(db,data.workspace_id);
 return data;
}

/** Simple agent editing: read one page, or apply small edits to the latest revision (no revision bookkeeping for the agent). */
function applyDocEdits(content:string,edits:any[]) {
 let out=content;
 for(const [i,e] of edits.entries()){
  if('append' in e){out=`${out.trimEnd()}\n\n${e.append}\n`;continue;}
  if('prepend' in e){out=`${e.prepend}\n\n${out.trimStart()}`;continue;}
  if('replace_section' in e){
   const lines=out.split('\n');const want=e.replace_section.replace(/^#+\s*/,'').trim().toLowerCase();
   const start=lines.findIndex(l=>/^#{1,6}\s/.test(l)&&l.replace(/^#+\s*/,'').trim().toLowerCase()===want);
   if(start<0) throw new Error(`Edit ${i+1}: heading "${e.replace_section}" not found. Headings: ${lines.filter(l=>/^#{1,6}\s/.test(l)).map(l=>l.replace(/^#+\s*/,'')).join(' | ')||'none'}`);
   const level=(lines[start].match(/^#+/)?.[0].length)||1;
   let end=lines.findIndex((l,j)=>j>start&&/^#{1,6}\s/.test(l)&&(l.match(/^#+/)![0].length<=level));if(end<0)end=lines.length;
   out=[...lines.slice(0,start+1),'',e.content.trim(),'',...lines.slice(end)].join('\n');continue;
  }
  const count=out.split(e.find).length-1;
  if(!count) throw new Error(`Edit ${i+1}: the exact "find" text was not found. Read the page again and copy the text exactly.`);
  if(count>1&&!e.all) throw new Error(`Edit ${i+1}: "find" matches ${count} places. Add more surrounding text or set all:true.`);
  out=e.all?out.split(e.find).join(e.replace):out.replace(e.find,()=>e.replace);
 }
 if(out.length>40000) throw new Error('Edited page exceeds 40,000 characters.');
 return out;
}
async function docsComposite(db:any,principal:{actorId:string;agentKeyId:string|null},action:string,input:any){
 const call=async(a:string,i:unknown)=>{const {data,error}=await db.rpc('workspace_admin_service',{_action:a,_input:i,_actor_id:principal.actorId,_agent_key_id:principal.agentKeyId});if(error)throw new Error(error.message);return data;};
 for(let attempt=0;attempt<3;attempt++){
  const pages=((await call('docs.list',{}))?.pages||[]) as any[];
  const page=pages.find(p=>p.slug===input.slug);
  if(action==='docs.read'){if(!page)throw new Error(`No page "${input.slug}". Existing slugs: ${pages.map(p=>p.slug).join(', ')}`);return {page};}
  const content=action==='docs.save'?input.content:applyDocEdits(page?.content||'',input.edits);
  try{const saved=await call('docs.save',{slug:input.slug,title:input.title||page?.title||input.slug,content,revision:page?.revision||0});return {page:saved,saved_as:'draft',next:'Call publish_documentation with this id and revision to make it public.'};}
  catch(e){if(!String((e as Error).message).includes('Reload')||attempt===2)throw e;}
 }
}

/** Assistant-friendly input: common aliases, slugs from titles, numeric strings and empty values are normalized before strict validation. */
const slugify=(v:unknown)=>String(v??'').trim().replace(/^https?:\/\/[^/]+/i,'').replace(/^\/?(docs\/)?/i,'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100);
function normalizeInput(action:string,input:unknown){
 const raw:any=input&&typeof input==='object'&&!Array.isArray(input)?{...input as any}:{};
 for(const k of Object.keys(raw)) if(raw[k]===null||raw[k]===undefined||raw[k]==='') { if(!(action==='docs.save'&&k==='content')) delete raw[k]; }
 if(action.startsWith('docs.')){
  for(const a of ['markdown','body','text','page_content']) if(raw[a]!==undefined&&raw.content===undefined){raw.content=raw[a];delete raw[a];}
  for(const a of ['page','path','name','page_slug','url']) if(raw[a]!==undefined&&raw.slug===undefined&&action!=='docs.reorder'){raw.slug=raw[a];delete raw[a];}
  if(raw.slug===undefined&&raw.title&&action==='docs.save') raw.slug=raw.title;
  if(raw.slug!==undefined) raw.slug=slugify(raw.slug);
  if(typeof raw.edits==='object'&&raw.edits&&!Array.isArray(raw.edits)) raw.edits=[raw.edits];
 }
 for(const k of ['revision','offset']) if(typeof raw[k]==='string'&&/^\d+$/.test(raw[k])) raw[k]=Number(raw[k]);
 return raw;
}
async function resolveDocTarget(db:any,principal:{actorId:string;agentKeyId:string|null},raw:any){
 const {data,error}=await db.rpc('workspace_admin_service',{_action:'docs.list',_input:{},_actor_id:principal.actorId,_agent_key_id:principal.agentKeyId});
 if(error) throw new Error(error.message);
 const pages=(data?.pages||[]) as any[];
 const page=pages.find(p=>(raw.id&&p.id===raw.id)||(raw.slug&&p.slug===raw.slug));
 if(!page) throw new Error(`No documentation page matches ${raw.id?`id "${raw.id}"`:`slug "${raw.slug||''}"`}. Existing slugs: ${pages.map(p=>p.slug).join(', ')}`);
 raw.id=page.id; if(raw.revision===undefined) raw.revision=page.revision; delete raw.slug;
}
function objectShape(schema:any):Record<string,any>|null{
 let s=schema; for(let i=0;i<5&&s&&!s.shape;i++) s=s._def?.schema||s._def?.innerType;
 return s?.shape||null;
}
function fieldsOf(action:string){
 const shape=objectShape(schemas[action]); if(!shape) return {};
 return Object.fromEntries(Object.entries(shape).map(([k,v]:[string,any])=>[k,v.isOptional?.()?'optional':'required']));
}
function explainInvalid(action:string,error:z.ZodError){
 const issues=error.issues.map(i=>i.code==='unrecognized_keys'?`unexpected field(s) ${(i as any).keys.map((k:string)=>`"${k}"`).join(', ')}`:`${i.path.join('.')||'input'}: ${i.message}`);
 const fields=Object.entries(fieldsOf(action)).map(([k,v])=>`${k}${v==='optional'?'?':''}`).join(', ');
 return `Invalid input for ${action}: ${issues.slice(0,6).join('; ')}. Accepted fields: ${fields||'none'}.`;
}
