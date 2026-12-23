import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {base44} from '@/api/base44Client';
import {CATALOG,byId} from '@/lib/integrations-catalog';
import {defaultGuide} from '@/lib/integration-guides';
import {callbackFor} from '@/lib/integration-origin';
import GuideMedia from '@/v2/admin-preview/GuideMedia';
import ConnectionList from '@/v2/admin-preview/ConnectionList';
import HashnodeCheck from '@/v2/admin-preview/HashnodeCheck';
import GuideConfirm from '@/v2/admin-preview/GuideConfirm';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Select,SelectTrigger,SelectValue,SelectContent,SelectItem} from '@/components/ui/select';
import {Textarea} from '@/components/ui/textarea';
const db=base44.entities.IntegrationGuide,queryKey=['guide-library'];
export default function GuideEditor({integrations=false}){
 const client=useQueryClient(),[key,select]=useState(CATALOG[0].id),[draft,edit]=useState(null),[busy,lock]=useState(false);
 const q=useQuery({queryKey,queryFn:async()=>{let rows=[],cursor;do{const page=await db.list({sort:'-updated_date',limit:100,cursor});rows.push(...page.items);cursor=page.next_cursor}while(cursor);return rows}});
 const rows=q.data||[],provider=byId(key),saved=rows.find(r=>r.provider===key),custom=rows.filter(r=>r.provider.startsWith('page-')).sort((a,b)=>a.position-b.position);
 const g=draft||saved||(provider?defaultGuide(provider):{title:'',body:'',media:[],position:custom.length+1});
 const save=useMutation({mutationFn:async(remove)=>{
  if(remove)return db.delete(saved.id);
  const values={provider:key,title:g.title.trim(),body:g.body.trim(),source:g.source?.trim()||'',media:g.media||[],position:Number(g.position??(CATALOG.indexOf(provider)+1)),disabled:!!provider&&!!g.disabled};
  if(!values.title||!values.body)throw Error('Enter a title and content.');
  if(values.source&&new URL(values.source).protocol!=='https:')throw Error('Use an HTTPS source.');
  return saved?db.update(saved.id,values):db.create(values);
 },onSuccess:async(_,remove)=>{await client.invalidateQueries({queryKey});if(remove)select(CATALOG[0].id);edit(null)}});
 function change(p){save.reset();edit({...g,...p})}
 const [request,ask]=useState(null);
 function choose(id){const action=()=>{select(id);edit(null);save.reset()};if(draft)ask({title:'Discard unpublished changes?',description:'The published version will stay unchanged.',label:'Discard',action});else action()}
 if(q.isPending)return <p>Loading documentation…</p>;
 if(q.isError)return <Button onClick={()=>q.refetch()}>Retry loading documentation</Button>;
 return <fieldset disabled={busy||save.isPending} className="mx-auto grid w-full max-w-3xl gap-5 p-5 text-sm [&_label]:grid [&_label]:gap-2">
 <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{integrations?'Integrations':'Documentation'}</h1>{!integrations&&<Button variant="outline" onClick={()=>choose('page-'+crypto.randomUUID())}>Add page</Button>}</div>
 <div className="flex flex-wrap items-center gap-3"><Select value={key} onValueChange={choose} disabled={busy||save.isPending}><SelectTrigger aria-label="Page or integration" className="min-w-0 flex-1"><SelectValue/></SelectTrigger><SelectContent>{CATALOG.map(p=><SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}{!integrations&&custom.map(r=><SelectItem key={r.id} value={r.provider}>{r.title}</SelectItem>)}{!saved&&!provider&&<SelectItem value={key}>New page</SelectItem>}</SelectContent></Select>{(saved||provider)&&<a href={provider?'/docs?integration='+key:'/docs/'+key} target="_blank" rel="noopener">View published page ↗</a>}</div>
 {provider&&<div className="grid gap-3 rounded-xl border bg-muted/40 p-4"><div className="flex justify-between gap-2"><strong>{provider.name}</strong><label className="!flex items-center"><input type="checkbox" checked={!g.disabled} onChange={e=>change({disabled:!e.target.checked})}/>Allow new connections</label></div><p className="text-muted-foreground">{provider.sub} · Existing connections stay active.</p>{provider.mode==='oauth'&&<label>Authorized redirect URL<Input readOnly onFocus={e=>e.target.select()} value={callbackFor(key)}/></label>}</div>}
 {integrations&&key==='hashnode'&&<HashnodeCheck/>}
 {provider&&<ConnectionList key={key} provider={key}/>}
 {integrations?<p className="text-muted-foreground">Manage existing access above. Setup instructions are edited under Documentation.</p>:<>
 <div className="grid grid-cols-[1fr_7rem] gap-3"><label>Title<Input maxLength={120} value={g.title} onChange={e=>change({title:e.target.value})}/></label><label>Position<Input type="number" min="0" value={g.position??CATALOG.indexOf(provider)+1} onChange={e=>change({position:Math.max(0,Math.floor(Number(e.target.value)))})}/></label></div>
 <label>{provider?'Setup steps · One per line':'Paragraphs · One per line'}<Textarea maxLength={18000} className="min-h-72 leading-relaxed" value={g.body} onChange={e=>change({body:e.target.value})}/></label>
 <label>Reference link<Input value={g.source||''} onChange={e=>change({source:e.target.value})}/></label>
 <GuideMedia key={key} items={g.media||[]} change={media=>change({media})} setBusy={lock}/></>}
 <div className="flex flex-wrap gap-3"><Button disabled={!draft} onClick={()=>save.mutate(false)}>{save.isPending?'Saving…':'Publish changes'}</Button>{provider?!integrations&&<Button variant="outline" onClick={()=>change(defaultGuide(provider))}>Restore guide</Button>:saved&&<Button variant="destructive" onClick={()=>ask({title:'Delete this published page?',description:g.title,label:'Delete',action:()=>save.mutate(true)})}>Delete page</Button>}</div><p role="status">{save.isSuccess?'Saved':save.error?.message}</p><GuideConfirm request={request} clear={()=>ask(null)}/></fieldset>;
}