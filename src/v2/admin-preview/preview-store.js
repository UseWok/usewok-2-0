// Admin site settings: plans, promotions, announcements and notifications, saved in the UseWok cloud
// through /api/admin/drafts (admins only). Never reads or writes billing or subscriptions.
import {useSyncExternalStore,useEffect} from 'react';
import {getAccessToken} from '@base44/sdk';
import {DEFAULT_PLANS} from '@/v2/lib/promo-kinds';
import {initialDraft,validateDraft,changeDraft} from './draft-model.mjs';
let data=initialDraft(DEFAULT_PLANS),revision=0,status='loading',error='',loaded=false,queue=Promise.resolve();
const listeners=new Set();
let state={...data,status,error,mode:'cloud'};
const publish=()=>{state={...data,status,error,mode:'cloud'};listeners.forEach(fn=>fn())};
const subscribe=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
const snapshot=()=>state;
export async function adminDrafts(method,body){
 const t=getAccessToken();if(!t)throw Error('Session expirée, reconnectez-vous.');
 const res=await fetch('/api/admin/drafts',{method,headers:{authorization:`Bearer ${t}`,'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const json=await res.json().catch(()=>({}));
 if(res.status===409)throw Error('Modification concurrente : rechargez la page avant de réessayer.');
 if(!res.ok)throw Error(res.status===403?'Accès réservé aux admins.':json.error||'Enregistrement impossible.');
 return json;
}
async function load(){
 if(loaded)return;loaded=true;
 try{const row=await adminDrafts('GET');data=validateDraft(row.payload);revision=row.revision;status='ready';}
 catch(e){status='error';error=e.message||'Chargement impossible';loaded=false;}
 publish();
}
export function useAdminPreviewData(){const current=useSyncExternalStore(subscribe,snapshot,snapshot);useEffect(()=>{void load()},[]);return current;}
function transact(op,key,input){
 const task=queue.then(async()=>{
  if(status!=='ready')throw Error('Brouillons indisponibles');
  const next=changeDraft(data,op,key,input);
  const row=await adminDrafts('POST',{payload:next,revision});
  revision=row.revision;data=next;publish();
 });
 queue=task.catch(()=>{});return task;
}
export const savePlans=({data})=>transact('plans',null,data);
export const savePromotion=({data})=>transact('save','promotions',data);
export const deletePromotion=({data})=>transact('delete','promotions',data);
export const saveAnnouncement=({data})=>transact('save','announcements',data);
export const deleteAnnouncement=({data})=>transact('delete','announcements',data);
export const saveNotification=({data})=>transact('save','notifications',data);
export const deleteNotification=({data})=>transact('delete','notifications',data);
export const saveMaintenance=({data})=>transact('save','maintenance',data);