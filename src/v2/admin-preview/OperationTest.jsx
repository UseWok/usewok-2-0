import {useState} from 'react';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {previewOperation} from '@/lib/operations';
import {visuals,imageSlot} from '@/lib/operation-slots';
import {Textarea} from '@/components/ui/textarea';
import {Button} from '@/components/ui/button';
import OperationResult from '@/v2/admin-preview/OperationResult';

export default function OperationTest({profile,config,onDone,lock}){
 const {slot}=profile,[brief,write]=useState(''),[workspace,choose]=useState(''),[directory,pick]=useState(''),[query,ask]=useState('');
 const entry=config.directories.find(x=>x.name===directory),keys=visuals[slot]||[];
 const preview=useServerFn(previewOperation);
 const run=useMutation({mutationFn:()=>preview({data:{brief,workspace,query,directory,directoryRevision:entry?.revision||'',imageRevisions:keys.map(k=>config.settings[k].updated_date||''),slot,revision:profile.updated_date||''}}),onMutate:()=>lock(true),onSettled:()=>{lock(false);onDone()},gcTime:0});
 return <section className="grid min-w-0 gap-4 rounded-xl border p-4">
  <h2 className="text-base font-semibold">Crash test</h2>
  <fieldset className="grid min-w-0 gap-4 [&_label]:grid [&_label]:gap-2" disabled={run.isPending}>
   {!imageSlot(slot)&&<label>Workspace<select value={workspace} onChange={e=>{choose(e.target.value);run.reset()}}><option value="">Standalone preview</option>{config.workspaces.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label>}
   {slot==='directory'&&<><label>Directory · {config.directories.length} original templates<select value={directory} onChange={e=>{pick(e.target.value);run.reset()}}><option value="">Choose a directory</option>{config.directories.map(d=><option key={d.name} value={d.name} disabled={!d.enabled}>{d.name}{d.enabled?'':' · Paused'}</option>)}</select></label>
    {entry&&<details><summary className="cursor-pointer">Submission instructions</summary>{Object.entries(entry).map(([k,v])=>v&&!['name','enabled','revision'].includes(k)&&<div key={k} className="mt-3 whitespace-pre-wrap break-words"><strong className="block">{k.replaceAll('_',' ')}</strong>{v}</div>)}</details>}</>}
   <label>Test brief<Textarea className="min-h-28" maxLength={5000} value={brief} onChange={e=>write(e.target.value)} placeholder="Describe the task, audience and verified facts."/></label>
   {!imageSlot(slot)&&<label>Bright Data · optional web search<Textarea maxLength={1500} value={query} onChange={e=>ask(e.target.value)} placeholder="Public question for ChatGPT"/><span className="text-xs text-muted-foreground">Only this question and the public research context are sent to Bright Data. Private memory stays out of the search.</span></label>}
   {keys.map(k=><div className="flex flex-wrap justify-between gap-2 text-xs" key={k}><span>{config.templates[k].split('.')[0]}</span><strong>{config.settings[k].model}</strong></div>)}
   <p className="text-xs text-muted-foreground">Real provider charges apply. {query.trim()?'One web search. ':''}{imageSlot(slot)?'One image.':`One text request${keys.length?` and ${keys.length} image request${keys.length===1?'':'s'}`:''}.`} No external publishing or submission.</p>
   <Button disabled={!brief.trim()||!profile.enabled||(slot==='directory'&&!entry)||run.isPending} onClick={()=>run.mutate()}>{run.isPending?'Running…':'Run paid preview'}</Button>
  </fieldset>
  {(run.error||run.data?.error)&&<p role="alert" className="text-destructive">{run.error?.message||run.data.error}</p>}
  {run.data&&!run.data.error&&<OperationResult key={run.submittedAt} result={run.data}/>}
 </section>;
}