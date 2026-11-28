import { expect, test } from 'bun:test';
import postgres from 'postgres';

test.skipIf(!process.env.SUPABASE_DB_URL)('live support permissions deny direct token reads and anonymous session access', async () => {
  const sql=postgres(process.env.SUPABASE_DB_URL,{max:1,connect_timeout:10});
  try {
    const [permissions]=await sql`select has_table_privilege('authenticated','public.support_chat_sessions','SELECT') can_read,has_table_privilege('authenticated','public.support_chat_sessions','UPDATE') can_change,has_function_privilege('anon','public.get_support_chat_session()','EXECUTE') anonymous_session,has_function_privilege('authenticated','public.get_support_chat_session()','EXECUTE') owned_session`;
    expect(permissions.can_read).toBe(false);expect(permissions.can_change).toBe(false);
    expect(permissions.anonymous_session).toBe(false);expect(permissions.owned_session).toBe(true);
  }
  finally { await sql.end(); }
});