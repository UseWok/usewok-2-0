import {useInfiniteQuery,useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {connections,disconnect,testCmsConnection,testableCms} from '@/lib/admin-connections';
import {Button} from '@/components/ui/button';
import {useState} from 'react';
import GuideConfirm from '@/v2/admin-preview/GuideConfirm';
import PublishConnectionTest from '@/v2/admin-preview/PublishConnectionTest';
import {testPublishTargets} from '@/lib/admin-publish-test';
import {callbackFor} from '@/lib/integration-origin';
export default function ConnectionList({provider}){
 const [request,ask]=useState(null),[copyStatus,setCopyStatus]=useState('');
 async function copyCallback(){try{await navigator.clipboard.writeText(callbackFor('linkedin'));setCopyStatus('Copied');}catch{setCopyStatus('Select and copy the address below.');}}
 const load=useServerFn(connections),remove=useServerFn(disconnect),check=useServerFn(testCmsConnection);
 const test=useMutation({mutationFn:id=>check({data:{id,provider}})});
 const q=useInfiniteQuery({queryKey:['connections',provider],initialPageParam:null,queryFn:({pageParam})=>load({data:{provider,cursor:pageParam||undefined}}),getNextPageParam:last=>last.next||undefined});
 const action=useMutation({mutationFn:id=>remove({data:{id,provider}}),onSuccess:()=>q.refetch()});
 return <details className="rounded-xl border p-4"><summary className="cursor-pointer font-medium">Workspace connections</summary>
  {provider==='linkedin'&&<div className="my-3 grid gap-2 rounded-lg border p-3"><p className="font-medium">LinkedIn return address</p><p className="text-sm text-muted-foreground">Register this exact address in LinkedIn Developers under Auth → Authorized redirect URLs.</p><code className="select-all break-all text-xs">{callbackFor(provider)}</code><div className="flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" onClick={copyCallback}>Copy return address</Button><span className="text-xs text-muted-foreground" role="status">{copyStatus}</span></div></div>}
 {q.isPending?'Loading…':q.isError?<Button onClick={()=>q.refetch()}>Retry</Button>:!q.data.pages[0].items.length?<p className="pt-3 text-muted-foreground">No active connections.</p>:q.data.pages.flatMap(page=>page.items).map(row=><div key={row.id} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3"><div className="min-w-0 break-all"><strong>{row.workspace}</strong><p>{row.account}</p>{test.variables===row.id&&<p role="status" className="text-sm text-muted-foreground">{test.isPending?'Checking connection…':test.isError?'Unable to verify the connection. Try again.':test.data?.message}</p>}</div>{testableCms.includes(provider)&&<Button disabled={test.isPending} variant="outline" onClick={()=>test.mutate(row.id)}>Test connection</Button>}{testPublishTargets.includes(provider)&&<PublishConnectionTest provider={provider} row={row}/>}<Button disabled={action.isPending} variant="outline" onClick={()=>ask({title:`Disconnect ${row.account}?`,description:`This stops access for everyone in ${row.workspace}.`,label:'Disconnect',action:()=>action.mutate(row.id)})}>Disconnect</Button></div>)}
 {q.hasNextPage&&<Button disabled={q.isFetching} onClick={()=>q.fetchNextPage()}>Load more</Button>}{action.isError&&<p role="alert">Could not disconnect. Please retry.</p>}<GuideConfirm request={request} clear={()=>ask(null)}/></details>;
}