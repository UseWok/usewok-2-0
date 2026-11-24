import { expect, test } from "bun:test";
import { AGENT_SCOPES, ADMIN_SCOPES } from "../../supabase/functions/_shared/agent-access.js";
test("client provisioning keys never automatically get administrative scopes", () => { expect(AGENT_SCOPES.filter(s => !s.startsWith("blog:")).some(s => ADMIN_SCOPES.includes(s))).toBe(false); });