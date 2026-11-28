// V2 draft storage only. Never reads or writes billing, subscriptions or V1 tables.
import {useSyncExternalStore,useEffect} from 'react';
import {DEFAULT_PLANS} from '@/v2/lib/promo-kinds';
import {initialDraft,validateDraft,changeDraft} from './draft-model.mjs';
const KEY='usewok.v2.admin.drafts.v1';
// Lovable Cloud: drafts live in public.usewok_v2_admin_draft, admin-only by row-level security.
const remote=true;
const LIVE_BACKEND='insnzavveznkcwyzluvg.supabase.co';
const loopback=x=>{try{const u=new URL(x);return ['127.0.0.1','localhost','[::1]'].includes(u.hostname)&&['http:','https:'].includes(u.protocol)}catch{return false}};
const supabaseHost=()=>{try{return new URL(import.meta.env.VITE_SUPABASE_URL||'').hostname}catch{return ''}};
const allowed=()=>supabaseHost()!==LIVE_BACKEND;
let data=initialDraft(DEFAULT_PLANS),revision=0, status='loading',error='',loaded=false,client=null,queue=Promise.resolve();
const listeners=new Set();
let state={...data,status,error,mode:remote?'cloud':'browser'};
const publish=()=>{state={...data,status,error,mode:remote?'cloud':'browser'};listeners.forEach(fn=>fn())};
const subscribe=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
const snapshot=()=>state;
async function load(){
 if(loaded)return;loaded=true;
 try{
  if(supabaseHost()===LIVE_BACKEND)throw Error('Brouillons V2 refusés : la configuration pointe encore vers le backend live.');
  if(!allowed())throw Error('Brouillons autorisés uniquement sur un environnement local isolé.');
  if(remote){
   client=(await import('@/integrations/supabase/client')).supabase;
   const {data:row,error:e}=await client.from('usewok_v2_admin_draft').select('payload,revision').eq('id',1).single();
   if(e)throw Error('Supabase local : '+e.message);
   data=validateDraft(row.payload);revision=row.revision;
  }else{const raw=localStorage.getItem(KEY);if(raw){const row=JSON.parse(raw);data=validateDraft(row.payload);revision=row.revision;}}
  status='ready';
 }catch(e){status='error';error=e.message||'Chargement impossible';}
 publish();
}
export function useAdminPreviewData(){const current=useSyncExternalStore(subscribe,snapshot,snapshot);useEffect(()=>{void load()},[]);return current;}
function transact(op,key,input){
 const task=queue.then(async()=>{
  if(!allowed()||status!=='ready')throw Error('Brouillons indisponibles');
  const next=changeDraft(data,op,key,input);
  if(remote){
   const {data:row,error:e}=await client.from('usewok_v2_admin_draft').update({payload:next,revision:revision+1}).eq('id',1).eq('revision',revision).select('revision').maybeSingle();
   if(e)throw Error(e.message);
   if(!row)throw Error('Modification concurrente : rechargez la page avant de réessayer.');
   revision=row.revision;
  }else{
   const raw=localStorage.getItem(KEY);const previous=raw?JSON.parse(raw).revision:0;
   if(previous!==revision)throw Error('Modification dans un autre onglet : rechargez la page.');
   localStorage.setItem(KEY,JSON.stringify({revision:revision+1,payload:next}));revision++;
  }
  data=next;publish();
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
