import {expect,test} from 'bun:test';
import postgres from 'postgres';

// Temporary trigger fixtures roll back; no real placement, campaign or notification changes.
async function fixture(role,run){
 const sql=postgres(process.env.SUPABASE_DB_URL,{max:1,connect_timeout:10});
 const rollback=new Error('fixture rollback');
 try{await sql.begin(async tx=>{
  await tx`select set_config('request.jwt.claims',${JSON.stringify({role})},true),set_config('request.jwt.claim.role',${role},true),set_config('request.jwt.claim.sub','',true)`;
  await tx`create temporary table placement_fixture (like public.order_delivery_items including defaults) on commit drop`;
  // The restricted test connection has no auth-schema access; substitute only its
  // request identity readers in a temporary copy of the real hosted trigger.
  const [source]=await tx`select pg_get_functiondef('public.guard_delivery_item()'::regprocedure) definition`;
  const definition=source.definition.replace('public.guard_delivery_item()', 'pg_temp.fixture_delivery_guard()').replaceAll('auth.uid()', '(null::uuid)').replaceAll('auth.role()', "(current_setting('request.jwt.claims')::jsonb->>'role')");
  await tx.unsafe(definition);
  await tx`create trigger fixture_guard before update on placement_fixture for each row execute function pg_temp.fixture_delivery_guard()`;
  const [row]=await tx`insert into placement_fixture(order_id,status,title) values(${crypto.randomUUID()},'scheduled','Rollback fixture') returning id`;
  await run(tx,row.id);throw rollback;
 });}catch(e){if(e!==rollback)throw e;}finally{await sql.end();}
}
test.skipIf(!process.env.SUPABASE_DB_URL)('submitted directory records actual completion time, not its future planned day',async()=>{
 await fixture('service_role',async(tx,id)=>{
  const [r]=await tx`update placement_fixture set status='submitted',scheduled_for=now()+interval '7 days' where id=${id} returning completed_at,scheduled_for`;
  expect(r.completed_at).not.toBeNull();expect(new Date(r.completed_at).getTime()).toBeLessThan(new Date(r.scheduled_for).getTime());
 });
});
test.skipIf(!process.env.SUPABASE_DB_URL)('authenticated server can persist a verified directory with a genuine proof URL',async()=>{
 await fixture('service_role',async(tx,id)=>{
  const [r]=await tx`update placement_fixture set status='verified',proof_url='https://alternativeto.net/software/firenum/about/' where id=${id} returning status,verified_at,proof_url`;
  expect(r.status).toBe('verified');expect(r.verified_at).not.toBeNull();expect(r.proof_url).toBe('https://alternativeto.net/software/firenum/about/');
 });
});
test.skipIf(!process.env.SUPABASE_DB_URL)('anonymous directory completion remains forbidden even with a link',async()=>{
 await expect(fixture('anon',async(tx,id)=>{
  await tx`update placement_fixture set status='verified',proof_url='https://alternativeto.net/software/firenum/about/' where id=${id}`;
 })).rejects.toThrow('Delivered/verified requires explicit action');
});