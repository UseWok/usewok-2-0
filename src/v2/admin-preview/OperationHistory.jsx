import {slots} from '@/lib/operation-slots';
export default function OperationHistory({events}){
 return <section className="grid min-w-0 gap-2"><h2 className="font-semibold">Recent events</h2>
 {!events.length&&<p className="text-muted-foreground">No operations recorded yet.</p>}
 {events.map(e=><div key={e.id} className="grid grid-cols-[1fr_auto] gap-2 border-t py-3 text-xs"><div className="grid min-w-0 gap-1 break-words"><strong>{slots[e.slot]||'Web research'}</strong><span>{e.model} · {e.effort}</span><span className="text-muted-foreground">{e.detail|| (e.result_model?`Reported: ${e.result_model}`:e.source_count?`${e.source_count} sources`:'')}</span></div><div className="text-right"><p>{e.state}</p><time className="text-muted-foreground">{new Date(e.created_date).toLocaleString('en-GB',{timeZone:'UTC'})} UTC</time></div></div>)}
 </section>;
}