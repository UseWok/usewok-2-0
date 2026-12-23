import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {readDirectories,configureDirectory} from '@/lib/operations';
import {Link} from '@tanstack/react-router';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';

export default function DirectoryLibrary(){
 const load=useServerFn(readDirectories),save=useServerFn(configureDirectory),client=useQueryClient();
 const q=useQuery({queryKey:['directory-library'],queryFn:()=>load(),refetchOnWindowFocus:false});
 const [index,set]=useState(0),[draft,edit]=useState(null);
 const d=draft||q.data?.[index];
 const action=useMutation({mutationFn:()=>save({data:{name:d.name,instructions:d.prompt_template,enabled:d.enabled,revision:d.revision}}),onSuccess:async()=>{await Promise.all([q.refetch(),client.invalidateQueries({queryKey:['operation-settings']})]);edit(null)}});
 if(q.isPending)return <p>Loading directory templates…</p>;
 if(!d)return <Button onClick={()=>q.refetch()}>Reload templates</Button>;
 return <fieldset disabled={action.isPending} className="grid min-w-0 gap-4 rounded-xl border p-4 text-sm">
  <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Directory events · {q.data.length} templates</h2><Link className="underline" to="/admin/operations">Open AI operations</Link></div>
  <p className="text-muted-foreground">Use the Directory listing event to prepare a draft for review. Changes here affect draft generation, not live website submissions.</p>
  <select aria-label="Directory template" className="h-10 w-full rounded-lg border bg-background px-3" value={index} onChange={e=>{if(draft&&!confirm('Discard unsaved changes?'))return;set(Number(e.target.value));edit(null);action.reset()}}>{q.data.map((item,i)=><option value={i} key={item.name}>{item.name}{item.enabled?'':' · Paused'}</option>)}</select>
  <label className="flex items-center gap-2"><input type="checkbox" checked={d.enabled} onChange={e=>edit({...d,enabled:e.target.checked})}/>Allow draft events</label>
  <label className="grid gap-2">Directory prompt<Textarea className="min-h-44" maxLength={18000} value={d.prompt_template} onChange={e=>edit({...d,prompt_template:e.target.value})}/></label>
  {['category_rules','login_instructions','workflow_notes'].map(k=>d[k]&&<details key={k}><summary className="cursor-pointer capitalize">{k.replaceAll('_',' ')}</summary><p className="whitespace-pre-wrap py-2">{d[k]}</p></details>)}
  <details><summary className="cursor-pointer">Archive · {d.snapshots.length} snapshots · {d.baselines.length} baselines</summary><pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words py-3 text-xs">{JSON.stringify([...d.snapshots,...d.baselines],null,2)}</pre></details>
  <div className="flex flex-wrap gap-2"><Button disabled={!draft||!d.prompt_template.trim()} onClick={()=>action.mutate()}>{action.isPending?'Saving…':'Save template'}</Button><Button variant="outline" onClick={()=>edit({...d,prompt_template:d.original})}>Restore original</Button></div>
  <p role="status">{action.error?.message||(action.isSuccess&&!draft?'Saved':'')}</p>
 </fieldset>;
}