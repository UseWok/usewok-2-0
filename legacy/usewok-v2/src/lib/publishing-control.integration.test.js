import { expect, test } from 'bun:test';
import postgres from 'postgres';

const publishingKey = '14ad86ea-ef70-4ea5-a0de-507c8d50aef5';
const enabled = Boolean(process.env.SUPABASE_DB_URL);
async function connection(run) {
  const sql = postgres(process.env.SUPABASE_DB_URL, { max: 1, connect_timeout: 10 });
  try { await run(sql); } finally { await sql.end(); }
}

test.skipIf(!enabled)('Publishing Control has explicit blog publication permission, Operator does not', async () => {
  await connection(async sql => {
    const [key] = await sql`select scopes,revoked_at from public.agent_api_keys where id=${publishingKey}`;
    expect(key.revoked_at).toBeNull();
    expect(key.scopes).toContain('admin:blog:publish');
    const [operator] = await sql`select scopes from public.agent_api_keys where id='e97de891-e52d-4f35-9f85-85313abd2f0a'`;
    expect(operator.scopes).not.toContain('admin:blog:publish');
  });
});

async function fixture(run) {
  await connection(async sql => {
    const rollback = new Error('fixture rollback');
    try {
      await sql.begin(async tx => {
        const [source] = await tx`select pg_get_functiondef('public.publish_agent_blog_article(uuid,text,timestamptz,timestamptz)'::regprocedure) definition`;
        // The test connection is read-only for managed tables: temporary copies
        // retain the actual keys and trigger rules without touching client data.
        await tx`create temporary table fixture_keys as select * from public.agent_api_keys`;
        await tx`create temporary table fixture_publications as select * from public.publications`;
        await tx`create temporary table fixture_posts (like public.blog_posts including defaults)`;
        await tx`create temporary table fixture_reviews (like public.blog_editorial_reviews including defaults including indexes)`;
        await tx`create temporary table fixture_audits (like public.audit_logs including defaults)`;
        const [signature] = await tx`select pg_get_functiondef('public.article_editorial_signature(public.blog_posts)'::regprocedure) definition`;
        await tx.unsafe(signature.definition.replace('public.article_editorial_signature','pg_temp.fixture_signature'));
        const [guard] = await tx`select pg_get_functiondef('public.guard_article_editorial()'::regprocedure) definition`;
        await tx.unsafe(guard.definition.replace('public.guard_article_editorial()', 'pg_temp.fixture_guard()').replaceAll('public.publications','fixture_publications').replaceAll('public.agent_api_keys','fixture_keys').replaceAll('public.blog_editorial_reviews','fixture_reviews').replaceAll('public.article_editorial_signature(NEW)','pg_temp.fixture_signature(jsonb_populate_record(null::public.blog_posts,to_jsonb(NEW)))').replaceAll('public.article_editorial_signature(OLD)','pg_temp.fixture_signature(jsonb_populate_record(null::public.blog_posts,to_jsonb(OLD)))').replaceAll('public.main_blog_incident_restore(OLD,NEW)','false'));
        await tx`create trigger fixture_guard before insert or update on fixture_posts for each row execute function pg_temp.fixture_guard()`;
        await tx.unsafe(source.definition.replace('public.publish_agent_blog_article(', 'pg_temp.fixture_publish(').replace("coalesce(auth.role(),'')", "'service_role'").replaceAll('public.article_editorial_signature','pg_temp.fixture_signature').replaceAll('FROM public.agent_api_keys','FROM fixture_keys').replaceAll('FROM public.blog_posts','FROM fixture_posts').replaceAll('FROM public.publications','FROM fixture_publications').replaceAll('INTO public.blog_editorial_reviews','INTO fixture_reviews').replaceAll('UPDATE public.blog_posts','UPDATE fixture_posts').replaceAll('INTO public.audit_logs','INTO fixture_audits'));
        const slug = `approval-verification-${crypto.randomUUID()}`;
        const [post] = await tx`insert into fixture_posts(title,slug,content,status,featured,link_mode) values('UseWok campaign publication approvals',${slug},'Campaign validation saves direction. Work starts only after an explicit start or its deadline. Publication is a separate explicit decision.','draft',false,'dofollow') returning *`;
        await run(tx, post);
        throw rollback;
      });
    } catch (error) { if (error !== rollback) throw error; }
  });
}

test.skipIf(!enabled)('explicit Publishing Control publication works without a fabricated human review and retries are idempotent', async () => {
  await fixture(async (tx, post) => {
    expect(post.status).toBe('draft');
    const [initialReview] = await tx`select count(*)::integer n from fixture_reviews where post_id=${post.id}`;
    expect(initialReview.n).toBe(0);
    const [result] = await tx`select pg_temp.fixture_publish(${publishingKey},${post.slug},(select updated_at from fixture_posts where id=${post.id}),null) result`;
    expect(result.result.post.status).toBe('published');
    const [review] = await tx`select reviewed_by,reviewed_agent_key_id from fixture_reviews where post_id=${post.id}`;
    expect(review.reviewed_by).toBeNull();
    expect(review.reviewed_agent_key_id).toBe(publishingKey);
    const [saved] = await tx`select * from fixture_posts where id=${post.id}`;
    const [retry] = await tx`select pg_temp.fixture_publish(${publishingKey},${post.slug},(select updated_at from fixture_posts where id=${saved.id}),null) result`;
    expect(retry.result.duplicate).toBe(true);
    expect(retry.result.post.published_at).toBe(result.result.post.published_at);
    const [audit] = await tx`select count(*)::integer n from fixture_audits where entity_id=${post.id} and action='agent.blog.explicit_publish'`;
    expect(audit.n).toBe(1);
  });
});

test.skipIf(!enabled)('Operator cannot use the explicit Publishing Control publication operation', async () => {
  await expect(fixture(async (tx, post) => {
    await tx`select pg_temp.fixture_publish('e97de891-e52d-4f35-9f85-85313abd2f0a',${post.slug},${post.updated_at},null)`;
  })).rejects.toThrow('Blog publication permission required');
});
test.skipIf(!enabled)('publication refuses an outdated article revision', async () => {
  await expect(fixture(async (tx, post) => {
    await tx`update fixture_posts set updated_at=updated_at+interval '1 second',content='New saved direction' where id=${post.id}`;
    await tx`select pg_temp.fixture_publish(${publishingKey},${post.slug},${post.updated_at},null)`;
  })).rejects.toThrow('Article changed');
});
test.skipIf(!enabled)('Publishing Control still cannot publish a placeholder title', async () => {
  await expect(fixture(async (tx, post) => {
    await tx`update fixture_posts set title='Article 17' where id=${post.id}`;
    await tx`select pg_temp.fixture_publish(${publishingKey},${post.slug},(select updated_at from fixture_posts where id=${post.id}),null)`;
  })).rejects.toThrow('placeholder_title');
});
test.skipIf(!enabled)('publication refuses unverified or inactive destinations', async () => {
  await expect(fixture(async (tx, post) => {
    const [publication] = await tx`select id from public.publications where active=false limit 1`;
    expect(publication).toBeDefined();
    await tx`update fixture_posts set publication_id=${publication.id} where id=${post.id}`;
    await tx`select pg_temp.fixture_publish(${publishingKey},${post.slug},(select updated_at from fixture_posts where id=${post.id}),null)`;
  })).rejects.toThrow('Publication inactive or unverified');
});