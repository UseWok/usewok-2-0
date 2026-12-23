import {useState} from 'react';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {runAgentPreview} from '@/lib/admin-agent-preview';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';

export default function AgentFlowPreview({onDone}){
 const [question,setQuestion]=useState('');
 const start=useServerFn(runAgentPreview);
 const run=useMutation({mutationFn:()=>start({data:{question,confirmed:true}}),onSettled:onDone});
 return <section className="grid gap-3 rounded-xl border p-4">
  <h2 className="text-base font-semibold">Live agent preview</h2>
  <p className="text-muted-foreground">Researcher → Strategist → Writer. Uses public web research and two direct model requests. Provider charges apply. This preview does not publish.</p>
  <form className="grid gap-3" onSubmit={e=>{e.preventDefault();if(!run.isPending)run.mutate();}}>
   <label className="grid gap-2">Public research question<Textarea value={question} onChange={e=>setQuestion(e.target.value)} disabled={run.isPending} minLength={12} maxLength={500} required placeholder="What should SaaS teams measure when tracking AI referrals?"/></label>
   <Button className="justify-self-start" disabled={run.isPending||question.trim().length<12}>{run.isPending?'Running agents…':'Run live preview'}</Button>
  </form>
  {(run.isError||run.data?.error)&&<p role="alert" className="text-destructive">{run.data?.error||'Unable to start the preview.'}</p>}
  {run.data?.steps?.map(({agent,provider,text,sources},i)=><details key={agent} open className="rounded-lg border p-3"><summary className="cursor-pointer font-medium">{i+1}. {agent} · {provider}</summary>
   <p className="mt-3 whitespace-pre-wrap break-words">{text}</p>
   {sources?.length>0&&<ul className="mt-3 list-inside list-disc break-words">{sources.map(s=><li key={s.url}><a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul>}
  </details>)}
 </section>;
}