import AgentNotes from '@/v2/admin-preview/AgentNotes';
import {useState} from 'react';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {saveOperation} from '@/lib/operations';
import {imageSlot,efforts} from '@/lib/operation-slots';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {Input} from '@/components/ui/input';

export default function OperationSettings({profile,models:builtIn,connections,template,onChange,onSaved}){
 const [draft,edit]=useState(profile),[filter,search]=useState(''),[original,setOriginal]=useState(!profile.instructions);
 const save=useServerFn(saveOperation),image=imageSlot(profile.slot);
 const action=useMutation({mutationFn:()=>save({data:{...draft,revision:profile.updated_date||''}}),onSuccess:r=>{if(r.saved){edit(r.saved);onSaved(r.saved)}}});
 const link=connections.find(c=>c.id===draft.connection_id);
 // a connected key lists its own models; the built-in provider keeps its catalogue
 const models=draft.connection_id?(link?.models||[]).map(id=>({id,text:true,image:true,reasoning:true})):builtIn;
 const choices=models.filter(m=>image?m.image:m.text),current=choices.find(m=>m.id===draft.model);
 function patch(fields){action.reset();edit({...draft,...fields});onChange()}
 return <fieldset disabled={action.isPending} className="session-record-block grid min-w-0 gap-4 rounded-xl border p-4 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-1.5">
  <div className="flex items-center justify-between gap-3"><strong>{link?.label||'Built-in provider'}</strong><label className="!flex items-center"><input type="checkbox" checked={draft.enabled} onChange={e=>patch({enabled:e.target.checked})}/>Enabled</label></div>
  <label>API<select value={draft.connection_id||''} onChange={e=>{patch({connection_id:e.target.value,model:'',effort:'default'});search('')}}>
   <option value="">Built-in provider</option>
   {draft.connection_id&&!link&&<option value={draft.connection_id}>Removed connection</option>}
   {connections.map(c=><option key={c.id} value={c.id} disabled={!c.enabled}>{c.label} · {c.hint}{c.enabled?'':' (paused)'}</option>)}
  </select></label>
  <label>Model · {choices.length} available<Input type="search" placeholder="Filter model IDs" value={filter} onChange={e=>search(e.target.value)}/>
  <select aria-label="Model" value={draft.model} onChange={e=>{patch({model:e.target.value,effort:'default'});search('')}}>
   {!current&&<option value={draft.model}>{draft.model?`${draft.model} (unavailable)`:'Choose a model'}</option>}
   {choices.filter(m=>m===current||m.id.toLowerCase().includes(filter.trim().toLowerCase())).map(m=><option key={m.id}>{m.id}</option>)}
  </select></label>
  {!image&&<label>Reasoning effort<select disabled={!current?.reasoning} value={draft.effort} onChange={e=>patch({effort:e.target.value})}>{efforts.map(x=><option key={x} value={x}>{x==='default'?'Provider default':x}</option>)}</select></label>}
  <p className="text-xs text-muted-foreground">Unsupported requests fail without switching models. The provider may not confirm reasoning effort.</p>
  <details><summary className="cursor-pointer font-medium">Instructions</summary><Textarea aria-label="Instructions" className="mt-3 min-h-64 leading-relaxed" maxLength={18000} value={original?template:draft.instructions} onChange={e=>{setOriginal(false);patch({instructions:e.target.value})}}/><Button className="mt-2" variant="outline" size="sm" onClick={()=>{setOriginal(true);patch({instructions:''})}}>Restore original</Button></details>
  <label>Memory<Textarea maxLength={6000} placeholder="Voice, constraints and recurring context" value={draft.memory} onChange={e=>patch({memory:e.target.value})}/></label>
  {!image&&<label>Public research context<Textarea maxLength={3000} placeholder="Only include information safe to share with Bright Data and ChatGPT." value={draft.search_context} onChange={e=>patch({search_context:e.target.value})}/></label>}
  <AgentNotes slot={profile.slot} profile={profile} draft={draft} patch={fields=>{setOriginal(!fields.instructions);patch(fields)}} onSaved={row=>{
   const rest=Object.fromEntries(['connection_id','model','effort','enabled','search_context'].filter(k=>draft[k]!==profile[k]).map(k=>[k,draft[k]]));
   setOriginal(!row.instructions);edit({...row,...rest});onSaved(row);if(Object.keys(rest).length)onChange();
  }}/>
  <div className="flex flex-wrap items-center gap-3"><Button disabled={draft.enabled&&!current&&(!profile.enabled||draft.model!==profile.model||draft.effort!==profile.effort||(draft.connection_id||'')!==(profile.connection_id||''))} onClick={()=>action.mutate()}>{action.isPending?'Saving…':'Save settings'}</Button><span role="status">{action.error?.message||action.data?.error||(action.data?.saved?'Saved':'')}</span></div>
 </fieldset>;
}