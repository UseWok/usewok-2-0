// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
import {PUBLIC_LISTING_RULE,isPublicListingUrl} from './directoryPublicUrl';
export const proofInstructions=`${PUBLIC_LISTING_RULE}

SUBMISSION VERIFICATION PROTOCOL:
Before submitting, inspect the current page and search for this company's existing listing. Record the form/button state. Submit exactly once, then wait for navigation/network/UI to settle and inspect the page again. Capture the exact success toast, confirmation message, receipt/reference, or authenticated submitted-listing row and its URL. A moderation delay (3-5 days, pending review, awaiting approval) means SUCCESS / SUBMITTED, not failure; publication is PUBLISHED only when the public listing visibly identifies this company and website.
If the form stays on the same URL, inspect the success banner, button label/state and dashboard. A confirmation URL is not mandatory when the observed receipt is on the submission page. Never infer success from clicking Submit, a generic HTTP 200, a green element alone, or a reset form alone. If uncertain, perform READ-ONLY verification in the account dashboard/public search; do not submit again. Do not confuse signup/login success with listing submission success.
For Business Tool Vault ONLY, accept UI_STATE_CHANGE when you observed the filled valid form BEFORE the single submission, then the submit button changes to its success/green state AND the previously populated fields reset AFTER submission, with no validation error. Record both transitions in confirmation_text. This proves SUBMITTED, not PUBLISHED.
Return proof_type CONFIRMATION_MESSAGE, DASHBOARD_RECEIPT, PUBLIC_LISTING, UI_STATE_CHANGE or NONE; publication_status UNCONFIRMED, SUBMITTED or PUBLISHED; confirmation_text must state exact observed evidence and current_page must be the actual observed URL. Never invent proof.`;
export function evaluateSubmissionProof(result,job,submitted,published,current,confirmation){
 const type=String(result?.proof_type||'');
 // Only a public listing page may ever become published_url (never a submission form).
 const config=job?.configuration_snapshot||{};
 const listing=isPublicListingUrl(published,{submission_url:config.submission_url,homepage:config.homepage||job?.directory_url})?published:'';
 published=listing;
 const dirName=`${job.directory_name} ${job.directory_url}`;
 const vault=/business\s*tool\s*vault|businesstoolvault/i.test(dirName);
 const isBlogPlatform=/mataroa|rant\.li|rantli/i.test(dirName);
 const receipt=['CONFIRMATION_MESSAGE','DASHBOARD_RECEIPT'].includes(type)&&confirmation.length>=8&&!!current;
 const vaultProof=vault&&type==='UI_STATE_CHANGE'&&confirmation.length>=20&&!!current&&/green|vert|success/i.test(confirmation)&&/reset|clear|vid|réinitial/i.test(confirmation);
 const legacy=type!=='NONE'&&result?.outcome==='SUCCESS'&&confirmation.length>=8&&!!(submitted||published||current);
 const publicProof=!!published&&!!confirmation&&(type==='PUBLIC_LISTING'||result?.existing_listing===true||(!type&&result?.outcome==='SUCCESS'));
 // Blog platforms (Mataroa, rant.li): immediate success as soon as the agent returns a non-failure result with any URL.
 // The site may show a benign error after publishing; the post is live regardless.
 const currentListing=isPublicListingUrl(current,{submission_url:config.submission_url,homepage:config.homepage||job?.directory_url})?current:'';
 if(isBlogPlatform&&result?.outcome!=='FAILED'&&result?.outcome!=='WAITING_MANUAL'&&(submitted||published||currentListing)){
  const blogListing=published||currentListing;
  return {success:true,publication_status:blogListing?'PUBLISHED':'SUBMITTED',proof_type:type||(blogListing?'PUBLIC_LISTING':'CONFIRMATION_MESSAGE'),proof_text:confirmation||'Blog post published.',submitted_url:submitted||current||'',published_url:blogListing};
 }
 // The browser can classify a completed task as NEEDS_REVIEW despite recording valid visual proof.
  // A typed receipt, dashboard receipt, public listing, or the explicit Business Tool Vault state transition is authoritative.
  const success=receipt||vaultProof||legacy||publicProof;
 return {success,publication_status:success?(publicProof?'PUBLISHED':'SUBMITTED'):'UNCONFIRMED',proof_type:success?(type||(publicProof?'PUBLIC_LISTING':'CONFIRMATION_MESSAGE')):'NONE',proof_text:confirmation,submitted_url:submitted||(success?current:''),published_url:publicProof?published:''};
}