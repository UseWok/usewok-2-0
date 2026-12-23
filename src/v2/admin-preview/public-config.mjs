// Public projection for the local Base44 preview. No promo codes or account information.
import {validateDraft, initialDraft} from './draft-model.mjs';
import {DEFAULT_PLANS} from '../lib/promo-kinds.js';
export const DRAFT_KEY='usewok.v2.admin.drafts.v1';
const pick=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x[k]]));
const noteFields=['title','description','media_type','media_url','poster_url','cta_label','cta_target'];
const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))?x:'';
export function publicConfig(draft,now=Date.now()){
 const d=validateDraft(draft);
 const plans=Object.fromEntries(['starter','pro','business'].map(k=>[k,pick(d.plans.value[k],['monthly','quarterly','yearly'])]));
 const p=d.promotions.filter(p=>p.active&&Date.parse(p.starts_at)<=now&&Date.parse(p.ends_at)>now).sort((a,b)=>Date.parse(a.ends_at)-Date.parse(b.ends_at)||a.id.localeCompare(b.id))[0];
 const a=d.announcements.find(a=>a.active);
 // Stable fallback version for existing drafts without timestamps.
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);};
 const pub=x=>pick(x,noteFields);
 const m=d.maintenance;
 return {plans,promo:p?pick(p,['id','event','name','kind','value','applies_to','ends_at','show_banner']):null,
 maintenance:m&&m.active&&m.date?{active:true,date:m.date,start_time:m.start_time||'08:00',end_time:m.end_time||'08:30',timezone:m.timezone||'UTC'}:null,
 announcement:a?{id:a.id+':'+hash(JSON.stringify([pub(a),a.tag,a.format,date(a.updated_date)])),format:a.format,tag:a.tag,...pub(a)}:null,
 news:d.announcements.filter(a=>a.show_in_news).slice().reverse().sort((a,b)=>(Date.parse(date(b.created_date))||0)-(Date.parse(date(a.created_date))||0)).slice(0,40).map(a=>({id:a.id,date:date(a.created_date),tag:a.tag,body:a.body,...pub(a)})),
 notifications:d.notifications.filter(n=>n.active).slice().sort((a,b)=>(Date.parse(date(b.created_date))||0)-(Date.parse(date(a.created_date))||0)).slice(0,50).map(n=>({id:n.id,date:date(n.created_date),title:n.title,body:n.body||'',category:n.category,image_url:n.image_url||'',target:n.target||''}))};
}
export function readPublicConfig(storage,now=Date.now()){
 const raw=storage.getItem(DRAFT_KEY);
 return publicConfig(raw?JSON.parse(raw).payload:initialDraft(DEFAULT_PLANS),now);
}