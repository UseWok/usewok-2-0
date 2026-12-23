import {useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {slots,agents,images} from '@/lib/operation-slots';
import {loadOperations,loadModelCatalog} from '@/lib/operations';
import {listConnections} from '@/lib/ai-connections';
import VisibilityCheck from '@/v2/admin-preview/VisibilityCheck';
import AgentFlowPreview from '@/v2/admin-preview/AgentFlowPreview';
import AgentNotes from '@/v2/admin-preview/AgentNotes';
import OperationSettings from '@/v2/admin-preview/OperationSettings';
import OperationTest from '@/v2/admin-preview/OperationTest';
import OperationHistory from '@/v2/admin-preview/OperationHistory';
import {Button} from '@/components/ui/button';
const queryKey=['operation-settings'];
export default function Operations(){
 const [slot,choose]=useState('research'),[dirty,changed]=useState(false),[busy,lock]=useState(false);
 const load=useServerFn(loadOperations),client=useQueryClient();
 const q=useQuery({queryKey,queryFn:()=>load(),refetchOnWindowFocus:false,retry:false,gcTime:0});
 const catalog=useServerFn(loadModelCatalog);
 const models=useQuery({queryKey:['operation-models'],queryFn:()=>catalog(),retry:false,refetchOnWindowFocus:false});
 const list=useServerFn(listConnections);
 const links=useQuery({queryKey:['ai-connections'],queryFn:()=>list(),retry:false,select:rows=>rows.filter(r=>r.provider!=='brightdata')});
 const config=q.data&&links.data&&{...q.data,models:models.data||[]};
 function select(next){if(dirty&&!confirm('Discard unsaved settings?'))return;choose(next);changed(false)}
 function saved(p){client.setQueryData(queryKey,old=>({...old,settings:{...old.settings,[p.slot]:p}}));changed(false)}
 const groups={'Agents':Object.keys(agents),'Text events':['chat','article','post','directory'],'Images':Object.keys(images)};
 return <div className="grid min-w-0 gap-5 text-sm [&_select]:h-10 [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-lg [&_select]:border [&_select]:bg-background [&_select]:px-2">
  <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">AI operations</h1><Button asChild variant="outline"><a href="/workspace?demo=1" target="_blank" rel="noopener">Open demo workspace</a></Button></header>
  {q.isPending||links.isPending?<p>Loading settings and available models…</p>:!config?<><p>Model settings unavailable. You can still edit notes.</p><select aria-label="Agent or event" value={slot} onChange={e=>choose(e.target.value)}>{Object.entries(slots).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select><AgentNotes key={slot} slot={slot}/><Button onClick={()=>q.refetch()}>Retry loading settings</Button></>:<>
   <label className="grid gap-2 font-medium">Agent or event<select disabled={busy} value={slot} onChange={e=>select(e.target.value)}>{Object.entries(groups).map(([name,list])=><optgroup key={name} label={name}>{list.map(k=><option key={k} value={k}>{slots[k]}</option>)}</optgroup>)}</select></label>
   {models.isPending?<p>Loading models…</p>:!config.models.length&&<p role="alert">Model catalog unavailable. Cloud notes are independent. <button className="underline" onClick={()=>models.refetch()}>Retry</button></p>}
   <fieldset className="min-w-0" disabled={busy}><OperationSettings key={slot} profile={config.settings[slot]} template={config.templates[slot]} models={config.models} connections={links.data} onChange={()=>changed(true)} onSaved={saved}/></fieldset>
   {dirty?<p>Save changes before testing.</p>:<OperationTest key={slot} profile={config.settings[slot]} config={config} onDone={()=>q.refetch()} lock={lock}/>}
   <AgentFlowPreview onDone={()=>q.refetch()}/>
   <VisibilityCheck/>
   <OperationHistory events={config.events}/>
  </>}
 </div>;
}