// Verbatim port of usewok-operations base44/shared/ionosAliasAgent.ts; only the secret reader changed.
const secrets = { get: (k: string) => process.env[k] ?? '' };
import {ionosConsentPolicy,ionosPasswordPolicy} from './ionosNavigationPolicy';

export const ionosAliasOutput = {type:'object',properties:{outcome:{type:'string',enum:['SUCCESS','ERROR','WAITING_MANUAL']},confirmation_text:{type:'string'},current_page:{type:'string'},error_message:{type:'string'}},required:['outcome','confirmation_text','current_page','error_message'],additionalProperties:false};

export function aliasForStartup(name: any){
 const local=String(name||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 if(!/^[a-z0-9][a-z0-9-]{1,50}$/.test(local))throw new Error('The startup name cannot be converted into a safe email alias.');
 return `${local}@usewok.com`;
}

export function ionosCredentials(){
 const password=secrets.get('DIRECTORY_IONOS_PASSWORD');
 if(!password)throw new Error('IONOS credentials are not configured.');
 return {values:[password],payload:{ionos_login_domain:'usewok.com',ionos_password:password}};
}

export function ionosAliasTask(client: any, attempt: any){
 const alias=client.directory_email_alias;
 if(!/^[a-z0-9][a-z0-9-]{1,50}@usewok\.com$/.test(alias||''))throw new Error('The saved client alias is invalid.');
 // Gmail MFA retrieval needs real credentials: only inject them when the secret is configured.
 const gmailPassword=secrets.get('GMAIL_SECURITY_INBOX_PASSWORD');
 const task=`Create exactly one IONOS email forwarding address for this client. The alias must be ${alias} and must forward only to support@usewok.com. This browser uses a persistent IONOS account profile. First inspect the current page: if the account dashboard, account menu or Email section is already authenticated, skip login entirely and continue there. Otherwise open https://my.ionos.fr/. This is an IONOS account-management task, not webmail: use the account login flow only. ${ionosConsentPolicy} ${ionosPasswordPolicy} After password submission, recover a blank redirect by navigating this same tab once to https://my.ionos.fr/, never to Webmail: forwarding aliases are managed in the customer portal. Confirm the authenticated account dashboard before opening Email. Never log out, clear cookies or reset the browser profile at the end. On the first login page, enter only <secret>ionos_login_domain</secret>, which is the authorized account domain, in the customer-number/email/domain field. Submit that page. On the following password page, enter only <secret>ionos_password</secret> and submit it. On each new screen take a fresh observation, identify the field by label and type, focus and clear it before entering its one matching secret. Never reuse a DOM index or coordinate from the previous page, append to autofill, or enter both secrets with a keyboard Tab chain. If a new tab is about:blank, navigate it explicitly before typing anything; if an IONOS page is white, wait for the actual password field before authentication, or use the single account-portal recovery after password submission. Never reload with consent visible, never loop through new tabs. Do not stop after the first login screen. Never enter an email address as the login identifier. Never combine the domain and password in one field, and never use the forwarding destination as a login identifier.

CRITICAL COMPETENCE — GMAIL 2FA & SECURITY CODE RETRIEVAL:
Most of the time, IONOS requests a security verification code (2FA / email challenge) during login or when creating the email alias ("Code de sécurité envoyé par e-mail", "Vérifiez vos e-mails", "Code à 6 chiffres").
The security code is sent to the administrator's personal Gmail address: antoinevalton954@gmail.com (NOT to the professional UseWok mailbox).
You have the competence, reflection, and authorized access to retrieve this code from Gmail:
1. If IONOS presents a screen asking for a security/verification code, DO NOT stop or fail.
2. Open a new tab or navigate to https://mail.google.com/
3. Access the Gmail inbox for antoinevalton954@gmail.com (search for "IONOS" or check the latest unread emails).${gmailPassword?` If the Gmail account is not already signed in, sign in one screen at a time using <secret>gmail_login_email</secret> as the email and <secret>gmail_app_password</secret> as the password. Never store or display these credentials. If Google refuses the sign-in with a challenge the app password does not clear, return WAITING_MANUAL with the exact blocking page instead of looping.`:` The Gmail inbox session is not configured with sign-in credentials in this run: if the inbox is not already signed in, return WAITING_MANUAL with the exact blocking page instead of looping.`}
4. Open the latest email from IONOS containing the security confirmation code (typically 6 digits).
5. Copy the code, return to the IONOS tab, input the code into the verification field, and submit/confirm.
6. Continue the forwarding alias creation on IONOS.

FORWARDING ALIAS CREATION:
After successful login, click Menu in the upper left, click Email in the dropdown, then find Redirection e-mail and click Créer. In the Email field enter only the local part ${alias.split('@')[0]}; do not change the already-selected usewok.com domain. In Redirection email enter support@usewok.com. Click Enregistrer. Confirm that the resulting address is ${alias}. Never create a mailbox, never change any existing address, domain, forwarding destination, billing setting, password, or unrelated account setting. If this alias already exists and forwards to support@usewok.com, treat that as SUCCESS only after visibly seeing ${alias} in the IONOS Redirection e-mail list, and quote that exact visible list line in confirmation_text. If a CAPTCHA or blocking restriction appears that cannot be resolved with the Gmail code, return WAITING_MANUAL with the exact blocking page. Return only the requested structured result.`;

 return {
  task,
  startUrl:'https://my.ionos.fr/',
  maxSteps:45,
  judge:true,
  judgeGroundTruth:`Verify that ${alias} exists as an IONOS forwarding address and forwards to support@usewok.com, or that no change was made because the task was blocked.`,
  structuredOutput:JSON.stringify(ionosAliasOutput),
  allowedDomains:[
    'ionos.com','www.ionos.com','my.ionos.fr','login.ionos.fr','id.ionos.fr','auth.ionos.fr','ionos.fr','www.ionos.fr','my.ionos.com','login.ionos.com','id.ionos.com','auth.ionos.com',
    'mail.google.com','accounts.google.com','google.com','www.google.com'
  ],
  secrets:{...ionosCredentials().payload,...(gmailPassword?{gmail_login_email:'antoinevalton954@gmail.com',gmail_app_password:gmailPassword}:{})},
  metadata:{client_id:client.id,alias_attempt_id:attempt,purpose:'ionos_alias',thinking:'enabled',model:'browser-use-2.0'},
  llm:'browser-use-2.0',
  thinking:true
 };
}