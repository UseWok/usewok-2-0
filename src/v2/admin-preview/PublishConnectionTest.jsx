import {useState} from 'react';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {publishConnectionTest,testTitle,testText} from '@/lib/admin-publish-test';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import GuideConfirm from '@/v2/admin-preview/GuideConfirm';

// Admin test: write an article (or post) by hand, then publish it for real to this destination.
export default function PublishConnectionTest({provider,row}){
 const [confirm,setConfirm]=useState(false);
 const [title,setTitle]=useState(testTitle);
 const [body,setBody]=useState(testText);
 const publish=useServerFn(publishConnectionTest);
 const action=useMutation({mutationFn:()=>publish({data:{provider,id:row.id,confirmed:true,title:title.trim(),body:body.trim()}}),retry:false});
 const kind=provider==='linkedin'?'post':'article';
 const ready=title.trim()&&body.trim();
 return <div className="grid gap-2">
  {provider!=='linkedin'&&<Input value={title} maxLength={200} onChange={e=>setTitle(e.target.value)} placeholder="Article title" aria-label="Test article title"/>}
  <Textarea value={body} maxLength={50000} rows={6} onChange={e=>setBody(e.target.value)} placeholder={kind==='post'?'Post text':'Article text (Markdown: # headings, lists, links, images)'} aria-label={`Test ${kind} text`}/>
  <Button type="button" variant="outline" disabled={action.isPending||!ready} onClick={()=>setConfirm(true)}>{action.isPending?'Publishing…':`Publish test ${kind}`}</Button>
  {action.isError&&<p role="alert" className="text-xs">Delivery was not confirmed. Check the destination before retrying.</p>}
  {action.data&&<p role="status" className="text-xs">{action.data.message}{action.data.url&&<> <a className="underline" href={action.data.url} target="_blank" rel="noopener noreferrer">Open destination</a></>}</p>}
  <GuideConfirm clear={()=>setConfirm(false)} request={confirm?{
   title:`Publish a real test ${kind}?`,
   description:`This sends “${title.trim()||testTitle}” to ${row.account}. Remove the test at the destination when done.`,
   label:`Publish test ${kind}`,action:()=>action.mutate(),
  }:null}/>
 </div>;
}