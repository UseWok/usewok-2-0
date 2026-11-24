import { expect, test } from 'bun:test';
import postgres from 'postgres';
async function fixture(run) {
  const sql=postgres(process.env.SUPABASE_DB_URL,{max:1,connect_timeout:10});
  const rollback=new Error('fixture rollback');
  try { await sql.begin(async tx => {
    await tx`create temporary table editorial_fixture (like public.blog_posts including defaults including indexes) on commit drop`;
    const [signature]=await tx`select pg_get_functiondef('public.article_editorial_signature(public.blog_posts)'::regprocedure) definition`;
    await tx.unsafe(signature.definition.replace('public.article_editorial_signature','pg_temp.fixture_signature'));
    const [source]=await tx`select pg_get_functiondef('public.guard_article_editorial()'::regprocedure) definition`;
    const [restore]=await tx`select pg_get_functiondef('public.main_blog_incident_restore(public.blog_posts,public.blog_posts)'::regprocedure) definition`;
    // The test connection cannot use managed auth functions; emulate a server SQL
    // caller in the temporary copy only, retaining every audit/row predicate.
    await tx.unsafe(restore.definition.replace('public.main_blog_incident_restore','pg_temp.fixture_incident_restore').replaceAll('auth.uid()','NULL::uuid').replaceAll('auth.role()',"nullif(current_setting('request.jwt.claim.role',true),'')"));
    await tx.unsafe(source.definition.replace('public.guard_article_editorial()','pg_temp.fixture_editorial_guard()').replaceAll('public.article_editorial_signature(NEW)','pg_temp.fixture_signature(jsonb_populate_record(null::public.blog_posts,to_jsonb(NEW)))').replaceAll('public.article_editorial_signature(OLD)','pg_temp.fixture_signature(jsonb_populate_record(null::public.blog_posts,to_jsonb(OLD)))').replaceAll('public.main_blog_incident_restore(OLD,NEW)','pg_temp.fixture_incident_restore(jsonb_populate_record(null::public.blog_posts,to_jsonb(OLD)),jsonb_populate_record(null::public.blog_posts,to_jsonb(NEW)))'));
    await tx`create trigger fixture_editorial before insert or update on editorial_fixture for each row execute function pg_temp.fixture_editorial_guard()`;
    await run(tx); throw rollback;
  }); } catch(error) { if(error!==rollback)throw error; } finally {await sql.end();}
}
test.skipIf(!process.env.SUPABASE_DB_URL)('an article publishes in one step without any review',async()=>{
  await fixture(async tx=>{const [post]=await tx`insert into editorial_fixture(title,slug,content,status,link_mode) values('Sans titre','fixture','SEO title: anything','published','dofollow') returning status`;expect(post.status).toBe('published');});
});
test.skipIf(!process.env.SUPABASE_DB_URL)('a duplicate slug is the one block on publishing',async()=>{
  await expect(fixture(async tx=>{await tx`insert into editorial_fixture(title,slug,content,status,link_mode) values('First','same-slug','A','published','dofollow')`;await tx`insert into editorial_fixture(title,slug,content,status,link_mode) values('Second','same-slug','B','published','dofollow')`;})).rejects.toThrow('duplicate key');
});
test.skipIf(!process.env.SUPABASE_DB_URL)('administrative saves never change lastmod and purchased links remain sponsored',async()=>{
  await fixture(async tx=>{
    const [post]=await tx`insert into editorial_fixture(title,slug,content,status,link_mode,sponsored_domains) values('Valid evidence','fixture','Evidence','draft','dofollow',array['client.com']) returning id,link_mode,content_updated_at`;
    expect(post.link_mode).toBe('sponsored');
    const [saved]=await tx`update editorial_fixture set updated_at=now()+interval '1 day',featured=true where id=${post.id} returning content_updated_at`;
    expect(saved.content_updated_at.getTime()).toBe(post.content_updated_at.getTime());
  });
});
