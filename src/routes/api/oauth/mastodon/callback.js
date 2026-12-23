import { createFileRoute } from "@tanstack/react-router";
import {membership,canManage} from '@/lib/workspace.server';

export const Route = createFileRoute("/api/oauth/mastodon/callback")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");
        const error = url.searchParams.get("error");

        if (error || !code || !state) {
          return new Response(redirectHtml("Mastodon connection was canceled or failed: " + (error || "missing code")), {
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }

        const db = context.getBase44().asServiceRole.entities.Integration;
        const [stateRecord] = await db.filter({ provider: `oauth_state:${state}` }, "-created_date", 1);
        if (stateRecord?.config?.provider !== 'mastodon' || Date.now()-Date.parse(stateRecord.connected_at)>900000) {
          return new Response(redirectHtml("OAuth session expired. Please retry from Integrations."), {
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }

        const { instance, client_id, ws_id } = stateRecord.config || {};
        const client_secret = stateRecord.secret;
        await db.delete(stateRecord.id);

        try {
          const m=await membership(context,{id:stateRecord.connected_by},stateRecord.workspace_id);
          if(!m || !canManage(m.role) || ws_id!==stateRecord.workspace_id)throw new Error('Workspace manager access required.');
          const callbackUrl = stateRecord.config.redirect_uri;
          const tokenRes = await fetch(`https://${instance}/oauth/token`, {
            method: "POST",
            headers: { "content-type": "application/json", "user-agent": "UseWok" },
            body: JSON.stringify({
              client_id,
              client_secret,
              redirect_uri: callbackUrl,
              grant_type: "authorization_code",
              code,
              scope: "read write:statuses write:media",
            }),
            signal: AbortSignal.timeout(10000),
          });

          if (!tokenRes.ok) {
            throw new Error(`Token exchange failed (${tokenRes.status}). Restart authorization.`);
          }

          const tokenData = await tokenRes.json();
          const accessToken = tokenData.access_token;

          const meRes = await fetch(`https://${instance}/api/v1/accounts/verify_credentials`, {
            headers: { authorization: `Bearer ${accessToken}`, "user-agent": "UseWok" },
            signal: AbortSignal.timeout(8000),
          });
          const me = await meRes.json();
          if (!accessToken || !meRes.ok || !me.id || !(me.username || me.acct)) throw new Error('Could not verify the account.');
          const handle = `@${me.username || me.acct}@${instance}`;

          const row = {
            workspace_id: ws_id,
            provider: "mastodon",
            account: handle,
            config: {
              instance,
              scopes: tokenData.scope || "read write:statuses write:media",
              token_type: tokenData.token_type,
            },
            secret: accessToken,
            connected_by: stateRecord.connected_by,
            connected_at: new Date().toISOString(),
          };

          const [prev] = await db.filter({ workspace_id: ws_id, provider: "mastodon" }, "-created_date", 1);
          if (prev) await db.update(prev.id, row);
          else await db.create(row);

          return new Response(redirectHtml(null, handle), {
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        } catch (err) {
          return new Response(redirectHtml("Failed to finalize Mastodon connection: " + err.message), {
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }
      },
    },
  },
});

// No intermediate screen: straight back to the workspace, where the integrations window shows the outcome.
function redirectHtml(errMsg) {
  const q = new URLSearchParams(errMsg ? { int_err: "mastodon", msg: String(errMsg).slice(0, 160) } : { int_ok: "mastodon" });
  return `<!DOCTYPE html><meta charset="utf-8"><title>UseWok</title><script>location.replace(${JSON.stringify("/workspace?" + q)})</script>`;
}