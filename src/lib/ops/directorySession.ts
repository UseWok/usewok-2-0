// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
import {browserApi,browserSessionUrl,redact} from './browserUseApi';
import {directoryCredentials} from './browserUseApi';
import {hasIonosVerification} from './emailVerificationPolicy';
export const validBrowserId=value=>/^[a-f0-9-]{36}$/i.test(String(value||''));
export function liveSessionUrl(session){
 if(session?.status!=='active')return '';
 try{const u=new URL(session.liveUrl);if(u.protocol==='https:'&&!u.username&&!u.password&&['live.browser-use.com','cloud.browser-use.com'].includes(u.hostname))return u.href;}catch{}
 return browserSessionUrl(session.id);
}
export async function findDirectoryTask(job){
 for(let n=1;n<=3;n++){
  const page=await browserApi(`/tasks?pageSize=100&pageNumber=${n}${job.browser_use_session_id?`&sessionId=${job.browser_use_session_id}`:''}`);
  const match=page.items?.find(t=>t.metadata?.job_id===job.id&&t.metadata?.launch_attempt_id===job.launch_attempt_id);
  if(match)return await browserApi(`/tasks/${match.id}`);
  if(n*page.pageSize>=page.totalItems)break;
 }
 return null;
}
export async function createDirectorySession(entities,job){
 let profileId=job.browser_use_profile_id;
 if(!profileId){const profile=await browserApi('/profiles','POST',{name:`Directory ${job.directory_name}`.slice(0,100),userId:job.id});profileId=profile.id;if(!validBrowserId(profileId))throw new Error('Profil navigateur non confirmé.');await entities.DirectorySubmission.update(job.id,{browser_use_profile_id:profileId});}
 const ionos=hasIonosVerification(directoryCredentials(job.configuration_snapshot||{}));
  const session=await browserApi('/sessions','POST',{profileId,startUrl:job.directory_url,persistMemory:true,proxyCountryCode:'fr'});
 if(!validBrowserId(session.id))throw new Error('Session navigateur non confirmée.');
 return session;
}
export function connectionInstructions(credentials){
 return (credentials.bindings||[]).map(b=>`${b.kind} (allowed hosts: ${b.hosts.join(', ')}): the username/email is the separate protected value <secret>${b.userKey}</secret> and the password is the separate protected value <secret>${b.passKey}</secret>. They are two independent secrets.`).join('\n')+`
EXACT CREDENTIAL ENTRY (ZERO TOLERANCE): Type each placeholder exactly as written, never guessed contents. The username field receives ONLY the username placeholder; the password field receives ONLY the password placeholder. Never type both into one field; never join, split, trim, re-case, translate, substitute or add any character (no ! # $ % ? or space, no newline); never swap fields; never convert an email into a username or the reverse; never invent a variant or a 'corrected' version. Clear the field completely before typing. Before submitting, inspect each field: the username field must contain only the username (no password, no separator) and the password field must be one masked value; if anything differs, clear and retype it once. If a login fails, first re-check the mapping and field contents; never try variants. Never print the secrets.`;
}