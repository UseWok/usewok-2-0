// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
import {safeUrl,redact} from './browserUseApi';
const navigationFields=['submission_url','homepage','prompt_template','login_instructions','category_rules','workflow_notes'];
const allowedActions=new Set(['navigate','go_to_url','click','input','select_dropdown','scroll','wait','switch_tab','upload_file','send_keys','done']);
export function safeObservedRoute(task,config){
 const hosts=[new URL(config.submission_url).hostname,new URL(config.homepage).hostname];
 return (Array.isArray(task?.steps)?task.steps:[]).slice(0,100).flatMap(step=>{
  const url=safeUrl(step.url,[],hosts);if(!url)return [];
  const actions=(Array.isArray(step.actions)?step.actions:[]).flatMap(raw=>{let action;try{action=typeof raw==='string'?JSON.parse(raw):raw;}catch{return [];}
   return Object.keys(action||{}).filter(key=>allowedActions.has(key));});
  // Never persist input text, mailbox pages, stale DOM indices, screenshots, tokens or credentials.
  return [{url,actions}];
 });
}
export async function captureExecutionBaseline(entities,job,task,values=[]){
 if(job.status!=='SUCCESS'||job.manual_status_override||job.listing_already_present||!job.browser_use_task_id||['MANUAL','DEPENDENCY'].includes(job.proof_type))return {saved:false};
 const existing=(await entities.DirectoryExecutionBaseline.filter({directory_id:job.directory_id,locked:true},{limit:1})).items[0];
 if(existing)return {saved:false,locked:true};
 const config=job.configuration_snapshot||{};
 if(!config.submission_url||!config.homepage)return {saved:false};
 const navigation_config=Object.fromEntries(navigationFields.filter(k=>config[k]!==undefined).map(k=>[k,typeof config[k]==='string'?redactBaseline(config[k],values):config[k]]));
 const observed_route=safeObservedRoute(task,config);
 await entities.DirectoryExecutionBaseline.create({directory_id:job.directory_id,directory_name:job.directory_name,source_job_id:job.id,source_task_id:job.browser_use_task_id,locked_at:new Date().toISOString(),locked:true,navigation_config,observed_route,trace_available:observed_route.length>0,replay_mode:'LOCKED_INSTRUCTIONS'});
 return {saved:true,trace_available:observed_route.length>0};
}
function redactBaseline(text,values){let safe=String(text);for(const value of values.filter(Boolean))safe=safe.split(value).join('[REDACTED]');return safe.slice(0,12000);}
export async function applyExecutionBaseline(entities,job){
 const saved=(await entities.DirectoryExecutionBaseline.filter({directory_id:job.directory_id,locked:true},{sort:'created_date',limit:1})).items[0];
 if(!saved)return job;
 const config=job.configuration_snapshot||{},baseline=saved.navigation_config;
 // Never change a destination, credentials, per-client cookies, membership or proof policy.
 if(baseline.submission_url!==config.submission_url||baseline.homepage!==config.homepage)return job;
 return {...job,configuration_snapshot:{...config,...Object.fromEntries(navigationFields.filter(k=>baseline[k]!==undefined).map(k=>[k,baseline[k]]))},execution_baseline:{id:saved.id,source_task_id:saved.source_task_id,observed_route:saved.observed_route||[],replay_mode:saved.replay_mode}};
}
export function baselineInstructions(job){
 if(!job.execution_baseline)return '';
 return `LOCKED SUCCESSFUL DIRECTORY PATH: configuration from a proven submission has been frozen. Follow its ordered connection and navigation instructions, not a newly invented route. Observed non-sensitive route (action TYPES only, not a deterministic script): ${JSON.stringify(job.execution_baseline.observed_route).slice(0,9000)}. Substitute only this client's factual form values. Re-observe DOM on each page; old indices and coordinates are never reusable selectors. If the proven control/path no longer exists, stop NEEDS_REVIEW with the changed phase; do not rewrite the baseline or improvise another route. Skip authenticated login only after checking the matching account. On a resumed session, continue from its current matching phase, do not replay earlier submission. Current IONOS recovery/security rules and duplicate/proof checks always take precedence.`;
}