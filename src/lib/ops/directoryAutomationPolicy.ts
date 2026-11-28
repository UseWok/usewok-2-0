// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
import {connectionInstructions} from './directorySession';
import {emailVerificationPolicy} from './emailVerificationPolicy';
import {humanAuthPolicy} from './directoryV3Policy';
export function directoryAutomationPolicy(credentials,profile={}){
 return `CURRENT EXECUTION POLICY (takes precedence over older frozen instructions about stopping or registration):
${credentials.registrationAllowed?'If no account exists, create the necessary free directory account using the supplied protected registration credential and client alias. Save the login in this browser profile. If an account already exists, log in instead; never make a duplicate account.':'Existing dedicated credentials are supplied: use the existing login/SSO account, not registration. Missing login fields in company facts do not mean credentials are missing.'}
Public client contact/support email is OPTIONAL: use ONLY ${profile.support_email&&profile.support_email!=='UNKNOWN'?profile.support_email:'UNKNOWN (no publicly sourced support address)'} when this directory explicitly requests a client contact email. Never use the operator support address or profile contact_email as a substitute. Leave optional contact fields blank when UNKNOWN; if the site requires one, request the actual client contact. Account authentication uses ONLY dedicated protected login, or the explicitly permitted registration alias.
PROTECTED CREDENTIAL ENTRIES:\n${connectionInstructions(credentials)||'No protected password configured.'}
EXISTING ACCOUNT LOGIN CHECKLIST:
Open the official Sign in / Log in route, not Sign up. If already authenticated with the configured account, keep the session and continue to Add/Submit listing. For a configured Google/GitHub account, choose the matching SSO button; enter the injected credentials only on its allowed identity-provider host. Handle identifier then password screens separately; continue after the first screen rather than treating it as login success. On combined email/password forms, fill both actual fields using the Directory login credential entry. Dismiss blocking overlays, re-inspect stale fields and confirm inputs before submitting once. Wait up to 15 seconds for redirects; verify the matching account plus an avatar/logout/dashboard element, then return to the directory submission. If a popup opens, switch to it and return after authentication; if blocked, use an offered same-tab flow. Inspect the actual inline error before retrying; one clean password submission per authentication flow in this execution, then preserve the session and ask for help, never a blind login loop. Never substitute the client contact email, public support email, alias or verification mailbox for a dedicated login username. Never reset a password or create a duplicate account. Missing company facts do not block authentication.
${humanAuthPolicy}
EMAIL ROLE SEPARATION: public listing contact = sourced client support_email ONLY if explicitly requested, never authentication; existing account login = protected directory/SSO username; new account = persisted client-specific registration credential; verification mailbox login = protected IONOS mailbox. Read only the verification message addressed to the actual login/alias used in this flow, from this directory and newer than the request. Do not reuse another client's OTP. Never change any contact or mailbox setting.

${emailVerificationPolicy(credentials)}

Infer operational category, tags, handle and marketing descriptions conservatively from the saved company facts. Do not invent founder identity, legal address, payment or other factual personal data. For an inaccessible dropdown, shadow DOM or custom field, use visual clicks/keyboard tabbing and screenshots before concluding it is blocked. For 404 or a broken submission route, try the directory homepage and its official Submit/Add listing navigation before requesting help. No blind repeated submits: inspect confirmation or existing listing first.
Request a human for an unresolved CAPTCHA, an unrecoverable site error, rejected real credentials/2FA, required payment, or missing factual information only after attempting the applicable safe recovery. Never purchase or bypass a CAPTCHA. Include precisely what was tried and what remains blocked. Use UNRECOVERABLE_SITE_ERROR only after both the official route and homepage navigation fail repeatedly; ordinary transient SITE_ERROR, missing fields, payment or login issues are not red-marker reasons. Only report SUCCESS with observed proof.
The application enforces a 30-minute maximum measured from browser creation, never from resume. Complete account verification, submission and final receipt/navigation checks before returning SUCCESS. The application closes the session after confirmed SUCCESS, even if time remains. Preserve an unfinished session for manual correction only within that original deadline; never promise a permanent browser. Never expose secret values in output, evidence or URLs.`;
}
export function navigationDomains(start,home,profile,credentials){
 const hosts=[start.hostname,home.hostname,...(credentials.allowedDomains||[])];
 try{hosts.push(new URL(profile.website).hostname);}catch{}
 const ionosHosts=[
  'email.ionos.fr','mail.ionos.fr','webmail.ionos.fr','login.ionos.fr','id.ionos.fr','auth.ionos.fr',
  'mail.ionos.com',
  'webmail.ionos.com',
  'login.ionos.com',
  'id.ionos.com',
  'auth.ionos.com',
  'ionos.com',
  'www.ionos.com',
  'ionos.fr',
  'www.ionos.fr',
  'ionos.de',
  'www.ionos.de',
  'naviga.ionos.com',
  'sso.ionos.com',
  'ui-portal.de',
  '1and1.com'
 ];
 const hasIonos=hosts.some(h=>/(^|\.)ionos\.(com|fr|de)$/i.test(h));
 return [...new Set([
  ...hosts.flatMap(h=>[h,h.startsWith('www.')?h.slice(4):`www.${h}`]),
  ...(hasIonos?ionosHosts:[])
 ])];
}