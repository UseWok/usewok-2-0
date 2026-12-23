import ReactMarkdown from 'react-markdown';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {Image} from '@/components/ui/image';
import {Button} from '@/components/ui/button';
import {storeDraft} from '@/lib/operations';
import {base44} from '@/api/base44Client';

async function persistImage({src}){
 const r=await fetch(src,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('Image could not be copied. Draft not saved.');
 const blob=await r.blob();
 if(!/^image\/(jpeg|png|webp)$/.test(blob.type)||blob.size>12000000)throw Error('Unsupported image. Draft not saved.');
 const file=new File([blob],`${crypto.randomUUID()}.${blob.type.split('/')[1]}`,{type:blob.type});
 return (await base44.integrations.Core.UploadPublicFile({file})).file_url;
}
export default function OperationResult({result}){
 const save=useServerFn(storeDraft);
 const {workspace,slot,title,pictures,sections,text,evidence}=result;
 const action=useMutation({mutationFn:async()=>save({data:{workspace,slot,title,sections,urls:await Promise.all(pictures.map(persistImage))}})});
 return <article className="grid min-w-0 gap-4 break-words rounded-xl border p-4">
  <strong>{title||'Preview'}</strong>
  {result.model&&<p className="text-xs text-muted-foreground">Requested: {result.model} · {result.effort} · Reported: {result.reported||'Not provided'}</p>}
  {text&&<div className="whitespace-pre-wrap leading-relaxed">{text}</div>}
  {pictures.map((pic,i)=><div key={pic.label} className="grid gap-3"><Image src={pic.src} alt={pic.label} fittingType="fit" className="aspect-video w-full rounded-lg bg-muted"/><small>{pic.label} · {pic.model} · Reported: {pic.reported||'Not provided'}</small>
   {sections&&<div className="space-y-3 leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_ul]:list-inside [&_ul]:list-disc"><ReactMarkdown skipHtml disallowedElements={['img']}>{sections[i]}</ReactMarkdown></div>}
  </div>)}
  {evidence&&<details><summary className="cursor-pointer">Search response and {evidence.sources.length} sources</summary><p className="my-4 whitespace-pre-wrap">{evidence.answer}</p>{evidence.sources.map(s=><a key={s.url} className="mb-2 block underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>)}</details>}
  {sections&&workspace&&<><p className="text-xs text-muted-foreground">Saving makes the generated images public and sends this draft to Strategist for review. It does not publish the article or post.</p><Button disabled={action.isPending||action.isSuccess} onClick={()=>action.mutate()}>{action.isPending?'Saving…':action.isSuccess?'Sent to review':'Save to Strategist'}</Button>{action.error&&<p role="alert">{action.error.message}</p>}</>}
 </article>;
}