import { sendTemplateEmail } from './transactional-email-templates/send-email.ts';

/** One action, one recipient, stable managed-email idempotency; never used by replay. */
export async function sendCampaignConfirmation(db:any,workspaceId:string,options:{test?:boolean;addon?:string;eventId?:string}={}) {
 const {data:o,error}=await db.from('orders').select('id,status,customer_id,customer_email,payment_source,automation_test,metadata,products(code,name),organizations(name)').eq('id',workspaceId).maybeSingle();
 if(error||!o||o.status!=='paid')throw new Error('Confirmation workspace unavailable.');
 if(options.test && !o.automation_test)throw new Error('Internal test workspace required.');
 if(o.automation_test && !options.test)return {sent:false,reason:'test_workspace'};
 const recipient=options.test?'support@usewok.com':o.customer_email;
 if(!recipient)return {sent:false,reason:'no_recipient'};
 const extras=Array.isArray(o.metadata?.addOns)?o.metadata.addOns:[];
 const sent=await sendTemplateEmail('campaign-confirmation',recipient,{idempotencyKey:`campaign-confirmation-${options.eventId||o.id}${options.test?'-internal-test':''}`,replyTo:'support@usewok.com',templateData:{pack:o.products?.name,company:o.organizations?.name,complimentary:o.payment_source==='complimentary',test:options.test===true,addon:options.addon,youtube:options.addon==='YouTube Launch'||['allin','bundle'].includes(o.products?.code)||o.metadata?.features?.youtube_launch===true||extras.includes('youtube'),custom:o.products?.code==='bundle',workspaceUrl:`https://usewok.com/app/${options.addon?'work':''}?workspace=${o.id}`}});
 // The $5 thank-you follows only a genuine paid purchase: never tests, invitations or replays.
 if(!options.test && o.payment_source!=='complimentary' && o.payment_source!=='external_payment'){
  await sendTemplateEmail('thank-you-gift',recipient,{idempotencyKey:`thank-you-gift-${options.eventId||o.id}`,replyTo:'support@usewok.com',templateData:{company:o.organizations?.name}}).catch((e)=>console.error('thank-you gift failed',e instanceof Error?e.message:e));
 }
 return sent;
}
