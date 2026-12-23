import {initialProfile} from '@/lib/operation-slots';
export async function profiles(db,keys){
 const rows=await db.OperationProfile.filter({slot:{$in:keys}},'-updated_date',150);
 return Object.fromEntries(keys.map(k=>[k,{...initialProfile(k),...rows.find(r=>r.slot===k)}]));
}
export async function logOperation(db,user,workspace_id,profile,execute){
 const actor=user.id,slot=profile.slot;
 if(!profile.enabled)throw Error(`${slot} is paused.`);
 const since=new Date(Date.now()-3600000).toISOString();
 const used=await db.OperationEvent.count({actor,created_date:{$gte:since}});
 if(used>=(user.role==='admin'?80:6))throw Error('Hourly operation limit reached.');
 const event=await db.OperationEvent.create({actor,workspace_id,slot,model:profile.model,effort:profile.effort,state:'running'});
 try{
  const result=await execute();
  await db.OperationEvent.update(event.id,{state:'completed',result_model:result.reported||'',source_count:result.sources?.length||0});
  return result;
 }catch(error){
  await db.OperationEvent.update(event.id,{state:'failed',detail:error.name==='TimeoutError'?'Request timed out.':String(error.message||'No confirmed result.').slice(0,240)});
  throw error;
 }
}