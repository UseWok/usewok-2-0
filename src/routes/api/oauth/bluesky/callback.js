import { createFileRoute } from "@tanstack/react-router";
import { REDIRECT_URI, SCOPE, asPost } from "@/lib/bluesky-oauth.server";
import { oauthDone } from "@/lib/oauth-result.server";
import {membership,canManage} from '@/lib/workspace.server';

// Return address of the Bluesky approval screen: exchanges the code for DPoP-bound tokens.
export const Route = createFileRoute("/api/oauth/bluesky/callback")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code"), state = url.searchParams.get("state"), iss = url.searchParams.get("iss");
        if (url.searchParams.get("error") || !code || !state) return oauthDone("bluesky", "The authorization was canceled.");

        const db = context.getBase44().asServiceRole.entities.Integration;
        const [st] = await db.filter({ provider: `oauth_state:${state}` }, "-created_date", 1);
        if (!st || st.config?.provider !== "bluesky") return oauthDone("bluesky", "This sign-in link expired. Try again.");
        await db.delete(st.id);
        const c = st.config;
        if (Date.now() - Date.parse(st.connected_at) > 15 * 60000) return oauthDone("bluesky", "This sign-in link expired. Try again.");
        if (iss && iss !== c.issuer) return oauthDone("bluesky", "Unexpected authorization server.");

        try {
          const m=await membership(context,{id:st.connected_by},st.workspace_id);
          if(!m || !canManage(m.role) || c.ws_id!==st.workspace_id)return oauthDone('bluesky','Workspace manager access required.');
          const { verifier, dpop } = JSON.parse(st.secret);
          const { data: tok, nonce } = await asPost(c.token, { grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI, code_verifier: verifier }, dpop, c.issuer, c.nonce);
          if (!tok.access_token || tok.sub !== c.did) throw new Error("The approved account does not match this handle.");
          const row = {
            workspace_id: c.ws_id,
            provider: "bluesky",
            account: `@${c.handle}`,
            config: { handle: c.handle, did: c.did, pds: c.pds, issuer: c.issuer, token_endpoint: c.token, scope: tok.scope || SCOPE, auth_mode: "oauth_atproto" },
            secret: JSON.stringify({
              access_token: tok.access_token,
              refresh_token: tok.refresh_token,
              expires_at: Date.now() + (tok.expires_in || 0) * 1000,
              dpop,
              nonce,
            }),
            connected_by: st.connected_by,
            connected_at: new Date().toISOString(),
          };
          const [prev] = await db.filter({ workspace_id: c.ws_id, provider: "bluesky" }, "-created_date", 1);
          if (prev) await db.update(prev.id, row);
          else await db.create(row);
          return oauthDone("bluesky");
        } catch (e) {
          return oauthDone("bluesky", e.message || "The connection could not be completed.");
        }
      },
    },
  },
});