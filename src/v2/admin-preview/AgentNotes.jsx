import {useEffect,useState} from 'react';
import {useMutation,useQuery} from '@tanstack/react-query';
import {useAuth} from '@/lib/AuthContext';
import {readNotes,saveNotes} from '@/lib/cloud-notes';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';

export default function AgentNotes({slot,profile,draft,patch,onSaved}){
 const {user}=useAuth(),id=user?.id&&`uw:notes:${user.id}:${slot}`;
 const [notice,set]=useState(''),[local,change]=useState(null);
 const query=useQuery({queryKey:['cloud-notes',user?.id,slot],queryFn:()=>readNotes(slot),enabled:!profile&&user?.role==='admin',retry:false,refetchOnWindowFocus:false,gcTime:0});
 const base=profile||query.data,values=draft||local||base||{};
 const save=useMutation({mutationFn:()=>saveNotes(base,values),onSuccess:async row=>{if(onSaved)onSaved(row);else{await query.refetch();change(null)}set('Notes saved to cloud.')}});
 useEffect(()=>{set('')},[draft?.instructions,draft?.memory]);
 if(!id||user.role!=='admin')return null;
 function update(fields){save.reset();set('');if(patch)patch(fields);else change({...values,...fields})}
 function store(){try{localStorage.setItem(id,JSON.stringify({memory:values.memory||'',instructions:values.instructions||''}));set('Saved on this device only.');}catch{set('Browser storage unavailable.');}}
 function restore(){try{const saved=JSON.parse(localStorage.getItem(id));if(!saved)return set('No local copy.');update({memory:saved.memory||'',instructions:saved.instructions||''});set('Local copy loaded. Not synced.');}catch{set('Cannot read local copy.');}}
 return <fieldset disabled={save.isPending||(!profile&&query.isPending)} className="session-record-block grid min-w-0 gap-3">
 {!draft&&<><label>Instructions<Textarea maxLength={18000} className="min-h-48" value={values.instructions??''} onChange={e=>update({instructions:e.target.value})}/></label><label>Memory<Textarea maxLength={6000} value={values.memory??''} onChange={e=>update({memory:e.target.value})}/></label></>}
 <div className="flex flex-wrap gap-2"><Button disabled={!base} onClick={()=>{set('');save.mutate()}}>{save.isPending?'Saving…':'Save notes to cloud'}</Button><Button variant="outline" onClick={store}>Save notes locally</Button><Button variant="ghost" onClick={restore}>Load local notes</Button></div>
 <small role="status">{save.error?.message||notice||(!profile&&query.isError?'Cloud unavailable. Save locally before reloading.':'Saves only memory and instructions. No AI connection required.')}</small></fieldset>;
}