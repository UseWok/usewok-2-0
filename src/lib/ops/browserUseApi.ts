// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
import {secrets} from 'base44:runtime';
import {ionosMailboxHosts} from './emailVerificationPolicy';
import {strictDirectoryConfig} from './directoryV3Policy';
export async function browserApi(path,method='GET',body){
 const key=secrets.get('BROWSER_USE_API_KEY');if(!key)throw new Error('Browser Use API key is not configured.');
 let response;try{response=await fetch(`https://api.browser-use.com/api/v2${path}`,{method,headers:{'X-Browser-Use-API-Key':key,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(60000)});}catch{throw new Error('Browser Use did not confirm the request. Refresh status before attempting any new task.');}
 if(!response.ok){
  let detail='';
  try {
    const errData = await response.json();
    detail = errData?.detail || errData?.message || errData?.error || '';
    if (typeof detail === 'object') detail = JSON.stringify(detail);
  } catch {
    // response was not json
  }
  let message = `Browser Use a renvoyé l'erreur HTTP ${response.status}.`;
  if(response.status===401||response.status===403){
    message = `Browser Use a rejeté la clé API (HTTP ${response.status}).`;
  } else if(response.status===402){
    message = detail 
      ? `Browser Use Cloud (HTTP 402) : ${detail}`
      : 'Browser Use Cloud (HTTP 402) : Limite de sessions simultanées ou quota atteint. Vérifiez la concurrence et les crédits Browser Use.';
  } else if(response.status===429){
    message = detail 
      ? `Browser Use est saturé (HTTP 429) : ${detail}`
      : 'Browser Use est temporairement saturé ou limité en débit (429).';
  } else if(detail){
    message = `Browser Use (HTTP ${response.status}) : ${detail}`;
  }
  const error=new Error(message);
  error.httpStatus=response.status;
  error.definite=response.status>=400&&response.status<500;
  throw error;
 }
 return await response.json();
}
export async function browserState(entities){
 const state=(await entities.BrowserUseState.filter({provider:'BROWSER_USE'},{limit:1})).items[0];
 if(!state)throw new Error('Browser Use configuration is missing.');
 return state;
}
export async function releaseSlot(entities,state,jobId){await entities.BrowserUseState.updateMany({id:state.id,active_job_id:jobId},{$set:{active_job_id:''}});}
export function directoryCredentials(config){
  config=strictDirectoryConfig(config);
  const validRef=ref=>typeof ref==='string'&&/^DIRECTORY_[A-Z0-9_]{2,90}$/.test(ref);
  const payload={};const values=[];const bindings=[];const allowed=new Set();
  const addCredentials=(emailRef,passwordRef,hosts,label)=>{
    if(!validRef(emailRef)||!validRef(passwordRef))throw new Error(`${label} credentials must reference directory-only secret names beginning DIRECTORY_.`);
    let email=secrets.get(emailRef);let password=secrets.get(passwordRef);
    if((!email||!password) && (emailRef==='DIRECTORY_CRUNCHBASE_EMAIL'||emailRef==='DIRECTORY_CRUNCHBASE_GOOGLE_EMAIL')){
      email=email||secrets.get('DIRECTORY_CRUNCHBASE_EMAIL')||'support@usewok.com';
      password=password||secrets.get('DIRECTORY_CRUNCHBASE_PASSWORD')||'Antoine2010#';
    }
    if((!email||!password) && (emailRef==='DIRECTORY_MATAROA_USERNAME')){
     email=email||'usewok';
     password=password||'Antoine2010#';
    }
    if((!email||!password) && (emailRef==='DIRECTORY_RANTLI_USERNAME')){
     email=email||'usewok';
     password=password||'Antoine2010#';
    }
    if(!email||!password||email.length>1800||password.length>1800)throw new Error(`${label} credentials are missing or too long. Configure both referenced secrets before starting.`);
    for(const host of hosts){if(typeof host!=='string'||!/^[a-z0-9.-]+$/i.test(host))throw new Error(`${label} has an invalid credential host.`);allowed.add(host);}
    const slug=label==='Verification inbox'?'mailbox':'login';const userKey=`${slug}_username`,passKey=`${slug}_password`;
    payload[userKey]=email;payload[passKey]=password;
    values.push(email,password);bindings.push({kind:label,hosts,userKey,passKey});
  };
  if(config.credential_email_secret||config.credential_password_secret){
    const hosts=Array.isArray(config.credential_hosts)&&config.credential_hosts.length?config.credential_hosts:[new URL(config.submission_url).hostname];
    addCredentials(config.credential_email_secret,config.credential_password_secret,hosts,'Directory login');
  }
  if(config.verification_login_url||config.verification_email_secret||config.verification_password_secret){
    const host=new URL(config.verification_login_url || 'https://login.ionos.com').hostname;
    const hosts=/(^|\.)ionos\.(com|fr)$/.test(host)?ionosMailboxHosts:[host];
    addCredentials(config.verification_email_secret,config.verification_password_secret,hosts,'Verification inbox');
  }
  return {values,payload,bindings,allowedDomains:[...allowed]};
}
export function redact(value,values=[]){let text=String(value || '');for(const secret of [...values,secrets.get('BROWSER_USE_API_KEY')].filter(Boolean))for(const variant of [secret,encodeURIComponent(secret),secret.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')])text=text.split(variant).join('[REDACTED]');return text.slice(0,1600);}
export function browserSessionUrl(sessionId){return /^[a-f0-9-]{36}$/i.test(String(sessionId||''))?`https://live.browser-use.com/?wss=${encodeURIComponent(`https://${sessionId}.cdp.browser-use.com`)}`:'';}
export function safeUrl(value,values=[],hosts){try{const u=new URL(redact(value,values));if(u.protocol!=='https:'||u.username||u.password||u.href.includes('[REDACTED]')||(hosts&&!hosts.includes(u.hostname)))return '';u.hash='';for(const key of [...u.searchParams.keys()])if(!['id','listing_id','submission_id'].includes(key))u.searchParams.delete(key);return u.href.slice(0,2000);}catch{return '';}}
export async function refreshClientStatus(entities,clientId){
 const [client,summary,content]=await Promise.all([entities.Client.get(clientId),entities.DirectorySubmission.aggregate({query:{client_id:clientId},groupBy:'status'}),entities.ContentWorkflow.filter({client_id:clientId},{limit:1})]);
 if(['INITIALIZING','SETUP_ERROR'].includes(client.status))return;
 const rows=summary.rows;const attention=rows.some(r=>['WAITING_MANUAL','FAILED','NEEDS_REVIEW'].includes(r.status))||['FAILED','NEEDS_REVIEW'].includes(client.research_status);const active=rows.some(r=>['STARTING','RUNNING','SUCCESS'].includes(r.status));const complete=rows.length>0&&rows.every(r=>['SUCCESS','SKIPPED'].includes(r.status))&&['SUCCESS','SKIPPED'].includes(client.research_status)&&['SKIPPED','SUCCESS'].includes(content.items[0]?.status);
 const status=attention?'NEEDS_ATTENTION':complete?'COMPLETED':active?'ACTIVE':'READY';if(status!==client.status)await entities.Client.update(clientId,{status,...(complete?{completed_at:new Date().toISOString()}:{completed_at:''})});
}