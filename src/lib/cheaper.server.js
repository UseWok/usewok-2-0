import {secrets} from 'base44:runtime';
import {safeUrl} from '@/lib/integrations-verify.server';
import {imageSlot} from '@/lib/operation-slots';

export async function api(path,body,override){
 const key=override||secrets.get('CHEAPERINFERENCE_API_KEY');
 if(!key)throw Error('Cheaper Inference is not configured.');
 const r=await fetch('https://api.cheaperinference.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'manual',signal:AbortSignal.timeout(body?150000:15000)});
 const data=await r.json().catch(()=>null);
 if(!r.ok||!data||data.error){const reason=({400:'Check model, output limit and reasoning compatibility.',401:'Invalid API key.',402:'Insufficient balance.',403:'Access denied.',429:data?.error?.code==='monthly_budget'?'The monthly budget of this API key is used up.':'Rate limited.',503:'No compatible provider available.'})[r.status];throw Error(`Cheaper Inference (${r.status}): ${reason||'Request failed.'}`);}
 return data;
}
export async function listModels(){
 const {data}=await api('models');
 return data.map(m=>({id:m.id,text:m.supported_endpoints?.includes('/v1/chat/completions'),image:m.supported_endpoints?.includes('/v1/images/generations'),reasoning:!!m.capabilities?.reasoning,limit:Number(m.max_output_tokens)||8192})).filter(m=>m.text||m.image).sort((a,b)=>a.id.localeCompare(b.id));
}
export function checkModel(profile,models){
 const m=models.find(x=>x.id===profile.model),image=imageSlot(profile.slot);
 if(!(image?m?.image:m?.text))throw Error(`Unavailable ${image?'image':'chat'} model: ${profile.model}. No substitution was made.`);
 if(profile.effort!=='default'&&(image||!m.reasoning))throw Error('This model does not advertise reasoning support.');
 return m;
}
export async function infer(profile,system,prompt,models,maxTokens=12288){
 if(!profile.enabled)throw Error(`${profile.slot} is paused.`);
 const m=checkModel(profile,models);
 const output=await api('chat/completions',{model:m.id,stream:false,max_tokens:Math.min(maxTokens,m.limit),...(profile.effort==='default'?{}:{reasoning_effort:profile.effort}),messages:[...(system?[{role:'system',content:system}]:[]),{role:'user',content:prompt}]});
 if(output.model&&output.model!==m.id)throw Error(`Model mismatch: requested ${m.id}, received ${String(output.model).slice(0,100)}.`);
 const choice=output.choices?.[0],text=choice?.message?.content;
 if(choice?.finish_reason==='length'||typeof text!=='string'||!text.trim())throw Error('Incomplete model response. No draft saved.');
 return {text:text.trim(),reported:output.model||''};
}
export async function illustrate(profile,prompt){
 const out=await api('images/generations',{model:profile.model,prompt,n:1});
 if(out.model&&out.model!==profile.model)throw Error('Image model mismatch.');
 const image=out.data?.[0];
 if(image?.url)return {src:safeUrl(image.url).href,reported:out.model||''};
 const b=image?.b64_json,mime=b?.startsWith('iVBOR')?'png':b?.startsWith('/9j/')?'jpeg':b?.startsWith('UklGR')?'webp':'';
 if(!mime||b.length>12000000)throw Error('No supported image returned.');
 return {src:`data:image/${mime};base64,${b}`,reported:out.model||''};
}