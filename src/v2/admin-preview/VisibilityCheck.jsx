import {useState} from 'react';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {measurePrompt,refreshMeasurement} from '@/lib/visibility-check';
import {PACK_ENGINES} from '@/lib/entitlements';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
const names={google:'Google AI Mode',aimode:'Google AI Mode',gemini:'Gemini',chatgpt:'ChatGPT',copilot:'Copilot',perplexity:'Perplexity',grok:'Grok',claude:'Claude'};
export default function VisibilityCheck(){
 const [plan,setPlan]=useState('starter'),[result,setResult]=useState(null);
 const start=useServerFn(measurePrompt),refresh=useServerFn(refreshMeasurement);
 const run=useMutation({mutationFn:data=>data.id?refresh({data}):start({data}),onSuccess:setResult,retry:false});
 const engines=PACK_ENGINES[plan];
 function submit(e){e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
  if(!confirm(`Send this exact prompt to ${engines.length} engines? This uses paid provider credits. Do not include private data.`))return;
  setResult(null);run.mutate({...data,confirmed:true});}
 return <details className="session-record-block rounded-xl border p-4"><summary className="cursor-pointer font-semibold">Visibility check by plan</summary>
 <form onSubmit={submit}><fieldset disabled={run.isPending} className="mt-4 grid min-w-0 gap-3 [&_label]:grid [&_label]:gap-1">
 <label>Plan<select name="plan" value={plan} onChange={e=>setPlan(e.target.value)}><option value="starter">Starter · $89/month</option><option value="pro">Pro · $169/month</option><option value="business">Business · $299/month</option></select></label>
 <p>Bright Data: {engines.slice(0,4).map(k=>names[k]).join(', ')}{engines.includes('grok')&&' · AnswerLine: Perplexity, Grok'}{engines.includes('claude')&&' · Cheaper Inference: Claude Haiku 5.5 (API, no country targeting)'}</p>
 <div className="grid gap-3 sm:grid-cols-2"><label>Brand<Input name="brand" required maxLength={80}/></label><label>Domain<Input name="domain" required maxLength={180} placeholder="example.com"/></label>
 <label>Requested country<Input name="country" pattern="[A-Z]{2}" defaultValue="FR" required maxLength={2}/></label><label>Prompt language<select name="lang">{['fr','en','de','es','it','pt','nl'].map(k=><option key={k}>{k}</option>)}</select></label></div>
 <label>Exact buyer prompt<Textarea name="prompt" required maxLength={1200}/></label>
 <p className="text-xs text-muted-foreground">Admin check only. Results are kept separate from customer metrics. Country coverage varies by engine.</p>
 <Button type="submit" disabled={result?.status==='running'}>{run.isPending?'Checking…':'Run paid check'}</Button></fieldset></form>
 {run.error&&<p role="alert">{run.error.message}</p>}
 {result&&<section aria-live="polite" className="mt-4 grid gap-3 break-words"><strong>{result.brand} · {result.prompts[0]}</strong>
 {Object.entries(result.engines).map(([key,state])=>{const a=result.answers.find(x=>x.engine===key);return <div key={key} className="border-t pt-2"><b>{names[key]}</b> · {state}{a?.text&&<><p>{a.mentioned?'Mentioned':'Not mentioned'} · {a.cited?'Cited':'No matching citation found'}</p><p className="whitespace-pre-wrap">{a.text}</p><small>{a.sources.join(', ')}</small></>}</div>})}
 {result.status==='running'&&<Button disabled={run.isPending} variant="outline" onClick={()=>run.mutate({id:result.id})}>Refresh results without resubmitting</Button>}</section>}
 </details>;
}