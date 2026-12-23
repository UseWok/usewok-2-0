import { PROVIDERS, credentials, exchangeCode } from "@/lib/oauth-providers.server";
import { oauthDone } from "@/lib/oauth-result.server";
import {membership,canManage} from '@/lib/workspace.server';

// Shared return handler of every one-click integration (Google, Meta, LinkedIn, X, Pinterest, TikTok).
export async function handleOAuthCallback({ request, params, context }) {
  const id = params.provider, p = PROVIDERS[id];
  if (!p) return oauthDone(id, "Unknown integration.");
  const url = new URL(request.url);
  const code = url.searchParams.get("code"), state = url.searchParams.get("state");
  const errorParam = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (errorParam || !code || !state) return oauthDone(id, errorParam || "The authorization was canceled.");

  const db = context.getBase44().asServiceRole.entities.Integration;
  const [st] = await db.filter({ provider: `oauth_state:${state}` }, "-created_date", 1);
  if (!st || st.config?.provider !== id) return oauthDone(id, "This sign-in link expired. Try again.");
  await db.delete(st.id);
  if (Date.now() - Date.parse(st.connected_at) > 15 * 60000) return oauthDone(id, "This sign-in link expired. Try again.");

  const m=await membership(context,{id:st.connected_by},st.workspace_id);
  if(!m || !canManage(m.role) || st.config.ws_id!==st.workspace_id) return oauthDone(id,'Workspace manager access required.');
  const cred = credentials(p);
  if (!cred) return oauthDone(id, "This integration is not configured yet.");
  try {
    const tok = await exchangeCode(id, p, cred, code, st.secret, st.config.redirect_uri);
    const prof = await p.profile(tok.access_token);
    if (id==='linkedin' && (!prof.info?.sub || !tok.scope.split(/[,\s]+/).includes('w_member_social'))) throw new Error('Approve Sign In with LinkedIn and Share on LinkedIn for this member.');
    const ws = st.config.ws_id;
    const row = {
      workspace_id: ws,
      provider: id,
      account: String(prof.account).slice(0, 120),
      config: { scope: tok.scope, profile: prof.info, auth_mode: "oauth2" },
      secret: JSON.stringify(tok),
      connected_by: st.connected_by,
      connected_at: new Date().toISOString(),
    };
    const [prev] = await db.filter({ workspace_id: ws, provider: id }, "-created_date", 1);
    if (prev) await db.update(prev.id, row);
    else await db.create(row);
    return oauthDone(id, null, m.workspace, st.config.lang);
  } catch (e) {
    return oauthDone(id, e.message || "The connection could not be completed.", m.workspace, st.config.lang);
  }
}