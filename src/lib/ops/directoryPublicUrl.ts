// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
// PUBLIC LISTING LINK POLICY — règle cloud unique.
// Un annuaire ne peut exposer que la page PUBLIQUE où la fiche du client est visible
// par n'importe qui, sans connexion. Un formulaire de soumission, une page de connexion,
// d'inscription, un tableau de bord, une page d'édition ou de compte ne sont JAMAIS
// une preuve ni une URL de publication. Tous les chemins de synchronisation
// (Browser Use, Notion, UseWok) passent par ce module.

export const PUBLIC_LISTING_RULE=`PUBLIC LISTING LINK RULE (BINDING — TAKES PRECEDENCE):
The only acceptable proof URL is the PUBLIC page where this company's listing is visible to anyone, without logging in.
NEVER return as published_url: the submission form, any login/signup page, the directory homepage, a dashboard, an edit/settings page, an onboarding or account page, or any step of the submission flow.
If no public listing page is visible, leave published_url EMPTY and return publication_status SUBMITTED. Never guess, never substitute another URL, never copy the page you used to submit. A confirmed submission without a public listing is still SUCCESS/SUBMITTED — just without a published URL.`;

const FORM_PATH=/(?:^|\/)(?:submit|submission|submissions|submit-a-(?:tool|startup|product|listing|project)|add|add-tool|add-your-(?:tool|product|startup|listing)|new|create|register|signup|sign-up|join|login|signin|sign-in|auth|account|dashboard|onboarding|edit|settings|admin|my)(?:\/|$|\?)/i;
// A sub-path of the submission URL is a flow step only when that next segment is a step keyword.
// /launch/1538 is a PUBLIC launch page, while /posts/new or /submit/step-2 are the flow itself.
const FLOW_STEP=/^(?:step|steps|new|edit|review|confirm|confirmation|payment|checkout|success|thank-you|thanks|preview|draft|details)$/i;

function parseUrl(value:any){
 try{const url=new URL(String(value||'').trim());return /^https?:$/.test(url.protocol)?url:null;}catch{return null;}
}
const host=url=>url.hostname.toLowerCase().replace(/^www\./,'');

export function isPublicListingUrl(value:any,directory:any={}){
 const target=parseUrl(value);
 if(!target)return false;
 const path=target.pathname.replace(/\/+$/,'');
 // The homepage never identifies the client's listing.
 if(!path)return false;
 if(FORM_PATH.test(target.pathname))return false;
 for(const reference of [directory?.submission_url,directory?.homepage]){
  const base=parseUrl(reference);
  if(!base||host(base)!==host(target))continue;
  const basePath=base.pathname.replace(/\/+$/,'');
  if(basePath&&basePath===path)return false;
  if(basePath&&basePath!=='/'&&path.startsWith(`${basePath}/`)){
   const next=path.slice(basePath.length+1).split('/')[0];
   if(FLOW_STEP.test(next))return false;
  }
 }
 return true;
}

export function publicListingUrl(job:any){
 const config=job?.configuration_snapshot||{};
 const candidate=job?.published_url;
 return isPublicListingUrl(candidate,{submission_url:config.submission_url,homepage:config.homepage||job?.directory_url})?String(candidate).trim():'';
}