const plansKeys=['starter','pro','business'];
const periods=['monthly','quarterly','yearly'];
export const initialDraft=defaults=>({plans:{value:structuredClone(defaults)},promotions:[],announcements:[],notifications:[],maintenance:{active:false,date:'',start_time:'08:00',end_time:'08:30',timezone:'UTC'}});
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
const str=(x,max,min=0)=>typeof x==='string'&&x.trim().length>=min&&x.length<=max;
const member=(x,values)=>values.includes(x);
const bool=x=>typeof x==='boolean';
const url=x=>str(x,2000)&&(!x||/^https:\/\/[^\s/]+(?:\/|$|\?|#)/i.test(x)||/^\/(?![\/\\])[^\s]*$/.test(x));
export function validateDraft(d){
 if(d&&typeof d==='object'&&!Array.isArray(d.notifications))d.notifications=[];
 ensure(d&&typeof d==='object'&&d.plans?.value&&Array.isArray(d.promotions)&&Array.isArray(d.announcements),'Brouillon invalide');
 for(const k of plansKeys)for(const p of periods){const x=d.plans.value[k]?.[p];ensure(Number.isInteger(x)&&x>=1&&x<=100000,'Tarif invalide (1 à 100000 €)');}
 ensure(d.promotions.length<=100&&d.announcements.length<=100&&d.notifications.length<=200,'Maximum 100 entrées par section');
 for(const rows of [d.promotions,d.announcements,d.notifications])ensure(new Set(rows.map(r=>r.id)).size===rows.length&&rows.every(r=>str(r.id,64,1)),'Identifiants invalides');
 for(const p of d.promotions){
 ensure(str(p.name,40,1)&&member(p.event,['black_friday','cyber_monday','summer_sale','new_year','spring_sale'])&&member(p.kind,['percent_off','amount_off','first_payment','free_months','extended_trial'])&&member(p.applies_to,['monthly','quarterly','yearly','all']),'Promotion invalide');
 ensure(Number.isFinite(p.value)&&p.value>0&&p.value<=100000&&(!member(p.kind,['percent_off','first_payment'])||p.value<=100),'Remise invalide');
 ensure(!member(p.kind,['free_months','extended_trial'])||Number.isInteger(p.value),'Durée entière requise');
 ensure(Date.parse(p.ends_at)>Date.parse(p.starts_at)&&bool(p.active)&&bool(p.show_banner)&&str(p.code||'',24)&&/^[A-Z0-9_-]*$/.test(p.code||''),'Dates ou code promotionnel invalides');
 }
 for(const a of d.announcements){
 ensure(str(a.title,80,1)&&str(a.description,400)&&str(a.body,5000)&&str(a.cta_label,40)&&member(a.tag,['new','improved','none'])&&member(a.format,['side','modal'])&&member(a.media_type,['none','image','video'])&&bool(a.active)&&bool(a.show_in_news),'Annonce invalide');
 ensure(url(a.media_url)&&url(a.poster_url)&&(member(a.cta_target,['changelog','home','explorer','strategist','defense','folders'])||url(a.cta_target)),'Adresse invalide');
 }
 for(const n of d.notifications){
 ensure(url(n.image_url??''),'Invalid notification image URL');
 ensure(str(n.title,120,1)&&str(n.body||'',300)&&member(n.category,['account','ai','product'])&&bool(n.active),'Notification invalide');
 ensure(!n.target||member(n.target,['changelog','home','explorer','strategist','defense','folders','ai'])||url(n.target),'Lien de notification invalide');
 }
 ensure(d.announcements.filter(a=>a.active).length<=1,'Une seule annonce active');
 if(d.maintenance&&typeof d.maintenance==='object'){
  ensure(bool(d.maintenance.active),'État maintenance invalide');
  ensure(str(d.maintenance.date||'',40),'Date maintenance invalide');
  ensure(str(d.maintenance.start_time||'',20),'Heure début invalide');
  ensure(str(d.maintenance.end_time||'',20),'Heure fin invalide');
  ensure(str(d.maintenance.timezone||'',20),'Fuseau horaire invalide');
 }
 return d;
}
export function changeDraft(state,op,key,data,makeId=()=>crypto.randomUUID()){
 let next=structuredClone(state);
 if(op==='plans')next.plans={value:structuredClone(data)};
 else if(op==='maintenance'){next.maintenance={...(next.maintenance||{active:false,date:'',start_time:'08:00',end_time:'08:30',timezone:'UTC'}),...data};return validateDraft(next);}
 else if(op==='save'){
  if(key==='maintenance'){next.maintenance={...(next.maintenance||{active:false,date:'',start_time:'08:00',end_time:'08:30',timezone:'UTC'}),...data};return validateDraft(next);}
  ensure(member(key,['promotions','announcements','notifications']),'Section inconnue');
  const id=data.id||makeId();const idx=next[key].findIndex(r=>r.id===id);
  ensure(!data.id||idx!==-1,'Entrée supprimée ou inconnue');
  const row={...(idx>=0?next[key][idx]:{}),...data,id};
  // USEWOK_DRAFT_TIMESTAMPS_V2
  const now=new Date().toISOString();row.created_date=idx>=0?(next[key][idx].created_date||''):now;row.updated_date=now;
  if(key==='announcements'&&row.active)next[key]=next[key].map(r=>({...r,active:false}));
  if(idx>=0)next[key][idx]=row;else next[key].push(row);
 }else if(op==='delete'){
  ensure(member(key,['promotions','announcements','notifications']),'Section inconnue');
  ensure(next[key].some(r=>r.id===data.id),'Entrée supprimée ou inconnue');
  next[key]=next[key].filter(r=>r.id!==data.id);
 }else throw Error('Action inconnue');
 return validateDraft(next);
}