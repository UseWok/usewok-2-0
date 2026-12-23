import {useState} from 'react';
import {base44} from '@/api/base44Client';
import {Image} from '@/components/ui/image';
import {compressGuide} from '@/lib/guide-media';

export default function GuideMedia({items,change,setBusy}){
 const [status,setStatus]=useState('');
 async function upload(e){
  const file=e.target.files[0];if(!file)return;e.target.value='';setBusy(true);setStatus('Compressing…');
  try{
   const compressed=await compressGuide(file,n=>setStatus(`Compressing ${n}% · Keep this tab visible`));
   setStatus('Uploading…');
   const {file_url}=await base44.integrations.Core.UploadPublicFile({file:compressed});
   if(!file_url)throw new Error('Upload failed.');
   change([...items,{kind:file.type.startsWith('video/')?'video':'image',url:file_url,caption:''}]);setStatus('');
  }catch(err){setStatus(err.message||'Upload failed.')}finally{setBusy(false)}
 }
 function move(i,offset){const list=items.slice();list.splice(i+offset,0,list.splice(i,1)[0]);change(list)}
 return <div className="grid gap-4"><p>Public media · Hide keys and personal details before uploading.</p>
 {items.map((m,i)=><div key={m.url+i} className="grid gap-2 rounded-xl border p-3">
 {m.kind==='video'?<video src={m.url} controls preload="metadata" className="max-h-60"/>:<Image src={m.url} className="h-48 w-full" fittingType="fit" alt={m.caption}/>}
 <input aria-label="Caption" className="rounded-lg border bg-transparent p-2" placeholder="Caption" value={m.caption||''} onChange={e=>change(items.map((x,j)=>i===j?{...x,caption:e.target.value}:x))}/>
 <div className="flex gap-4">{i>0&&<button type="button" onClick={()=>move(i,-1)}>Move up</button>}{i<items.length-1&&<button type="button" onClick={()=>move(i,1)}>Move down</button>}<button type="button" onClick={()=>change(items.filter((_,j)=>j!==i))}>Remove</button></div></div>)}
 <input aria-label="Upload public image or video" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" onChange={upload}/><span role="status">{status}</span></div>;
}