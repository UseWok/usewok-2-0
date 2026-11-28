import {expect,test} from 'bun:test';
import postgres from 'postgres';

async function rollbackFixture(run){
 const sql=postgres(process.env.SUPABASE_DB_URL,{max:1,connect_timeout:10});const rollback=new Error('rollback-only synchronization fixture');
 try{await sql.begin(async tx=>{await run(tx);throw rollback;});}catch(e){if(e!==rollback)throw e;}finally{await sql.end();}
}
test.skipIf(!process.env.SUPABASE_DB_URL)('Review timer has no approval effect in the installed database',async()=>{
 await rollbackFixture(async tx=>{
  const [source]=await tx`select pg_get_functiondef('public.approve_stale_reviews()'::regprocedure) definition`;
  await tx.unsafe(source.definition.replace('public.approve_stale_reviews','pg_temp.approve_stale_reviews').replaceAll('auth.role()',"'service_role'::text"));
  const [result]=await tx`select pg_temp.approve_stale_reviews() approved`;
  expect(result.approved).toBe(0);
 });
});
test.skipIf(!process.env.SUPABASE_DB_URL)('live continuation rule retries interrupted generation and due approved content, not review or finished work',async()=>{
 await rollbackFixture(async tx=>{
  const [source]=await tx`select pg_get_functiondef('public.campaign_work_actionable(text,text,timestamptz,timestamptz)'::regprocedure) definition`;
  await tx.unsafe(source.definition.replace('public.campaign_work_actionable','pg_temp.campaign_work_actionable'));
  for(const status of ['planned','processing','preparing','drafting','failed']){
   const [r]=await tx`select pg_temp.campaign_work_actionable(${status},'',now(),now()) actionable`;expect(r.actionable).toBe(true);
  }
  for(const status of ['approved','scheduled']){
   const [due]=await tx`select pg_temp.campaign_work_actionable(${status},'Written',now()-interval '1 day',now()) actionable`;expect(due.actionable).toBe(true);
   const [future]=await tx`select pg_temp.campaign_work_actionable(${status},'Written',now()+interval '1 day',now()) actionable`;expect(future.actionable).toBe(false);
  }
  for(const status of ['needs_review','in_review','cancelled','published','live','rejected']){
   const [r]=await tx`select pg_temp.campaign_work_actionable(${status},'',now(),now()) actionable`;expect(r.actionable).toBe(false);
  }
 });
});
test.skipIf(!process.env.SUPABASE_DB_URL)('actual atomic delivery RPC replays a lost response without overwriting a newer version and rejects changed input',async()=>{
 await rollbackFixture(async tx=>{
  for(const table of ['deliverables','agent_api_keys','agent_delivery_receipts'])await tx.unsafe(`create temporary table ${table} (like public.${table} including defaults) on commit drop`);
  const [source]=await tx`select pg_get_functiondef('public.save_agent_delivery(uuid,uuid,text,text,text,integer,jsonb)'::regprocedure) definition`;
  let definition=source.definition.replace('public.save_agent_delivery','pg_temp.save_agent_delivery').replaceAll('public.deliverables','pg_temp.deliverables').replaceAll('public.agent_api_keys','pg_temp.agent_api_keys').replaceAll('public.agent_delivery_receipts','pg_temp.agent_delivery_receipts').replaceAll('auth.role()',"'service_role'::text").replaceAll('public.automation_order_eligible(d.workspace_id)','true');
  await tx.unsafe(definition);
  const workspace=crypto.randomUUID(),agent=crypto.randomUUID(),id=crypto.randomUUID();
  await tx`insert into agent_api_keys(id,name,key_prefix,key_hash,created_by,workspace_ids) values(${agent},'Rollback-only key','fixture',${'a'.repeat(64)},${crypto.randomUUID()},${[workspace]})`;
  await tx`insert into deliverables(id,workspace_id,order_id,customer_id,category,type,title,status,version,content) values(${id},${workspace},${workspace},${crypto.randomUUID()},'editorial','editorial_article','Rollback-only content','preparing',1,'Before')`;
  const [first]=await tx`select pg_temp.save_agent_delivery(${agent},${id},'same-request',${'b'.repeat(64)},'preparing',1,${tx.json({content:'Saved',version:2})}) result`;
  expect(first.result.success).toBe(true);
  await tx`update deliverables set content='Newer client revision',version=3,status='needs_review' where id=${id}`;
  const [retry]=await tx`select pg_temp.save_agent_delivery(${agent},${id},'same-request',${'b'.repeat(64)},'preparing',1,${tx.json({content:'Saved',version:2})}) result`;
  expect(retry.result.duplicate).toBe(true);expect(retry.result.workspace_updated).toBe(false);
  const [current]=await tx`select content,version,status from deliverables where id=${id}`;expect(current.content).toBe('Newer client revision');expect(current.version).toBe(3);expect(current.status).toBe('needs_review');
  const [conflict]=await tx`select pg_temp.save_agent_delivery(${agent},${id},'same-request',${'c'.repeat(64)},'preparing',1,${tx.json({content:'Other'})}) result`;expect(conflict.result.http_status).toBe(409);
  const [stale]=await tx`select pg_temp.save_agent_delivery(${agent},${id},'new-request',${'d'.repeat(64)},'preparing',1,${tx.json({content:'Other'})}) result`;expect(stale.result.http_status).toBe(409);
  const [count]=await tx`select count(*)::int n from agent_delivery_receipts`;expect(count.n).toBe(1);
 });
});