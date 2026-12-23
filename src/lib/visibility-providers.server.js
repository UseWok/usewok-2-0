import {secrets} from 'base44:runtime';
import {infer,listModels} from '@/lib/cheaper.server';
import {trigger,readAnswer} from '@/lib/live-scan.server';
import {PACK_ENGINES} from '@/lib/entitlements';

export async function answerLine(engine,prompt,country){
 if(!['perplexity','grok'].includes(engine))throw Error('Unsupported engine');
 const key=secrets.get('ANSWERLINE_API_KEY');
 if(!key)throw Error('Missing AnswerLine configuration');
 const res=await fetch(`https://api.answerline.dev/v1/monitor/${engine}`,{method:'POST',redirect:'manual',headers:{authorization:`Bearer ${key}`,'content-type':'application/json'},body:JSON.stringify({prompt,country}),signal:AbortSignal.timeout(90000)});
 if(!res.ok)throw Error('Provider failure');
 const data=await res.json();
 if(!data.success||!data.result)throw Error('No answer');
 return {answer_text:data.result.text||data.result.markdown,sources:data.result.sources,model:data.result.model,charged:res.headers.get('x-credits-charged')};
}
const claude='claude-haiku-5.5';
async function queryClaude(prompt){
 const out=await infer({slot:'visibility',enabled:true,model:claude,effort:'default'},'',prompt,await listModels());
 return {answer_text:out.text,model:claude};
}
export async function measure({plan,prompt,domain,brand,country,lang}){
 const engines=PACK_ENGINES[plan],answers=[],runs={};
 const bright=engines.filter(k=>['google','chatgpt','gemini','copilot'].includes(k)).map(k=>k==='google'?'aimode':k);
 const others=engines.filter(k=>['perplexity','grok','claude'].includes(k));
 await Promise.all([trigger([prompt],lang,bright,country).then(result=>Object.assign(runs,result)),...others.map(async engine=>{
   const api=engine==='claude',at=Date.now(),provider=api?'Cheaper Inference':'AnswerLine';
   const meta={at,provider,lang,country:api?null:country};
   try{
    const rec=await (api?queryClaude(prompt):answerLine(engine,prompt,country));
    const answer=readAnswer(rec,brand,domain);
    runs[engine]={...meta,status:answer.failed?'failed':'done',model:typeof rec.model==='string'?rec.model.slice(0,100):engine,charged:rec.charged??null};
    answers.push({...answer,i:0,engine,observed_at:new Date().toISOString()});
   }catch{runs[engine]={...meta,status:'failed'}}
 })]);
 const status=Object.values(runs).some(r=>r.status==='running')?'running':answers.some(a=>a.text)?'done':'failed';
 return {runs,answers,status};
}