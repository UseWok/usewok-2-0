import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { canManage, membership } from "@/lib/workspace.server";
import { byId, publicCatalog } from "@/lib/integrations-catalog";
import { integrationsPane } from '@/lib/integrations-pane';
import { VERIFY } from "@/lib/integrations-verify.server";
import { PROVIDERS, authorizeUrl, credentials, randomToken, redirectUri, APP_URL } from "@/lib/oauth-providers.server";
import { CLIENT_ID as BSKY_CLIENT_ID, REDIRECT_URI as BSKY_REDIRECT, SCOPE as BSKY_SCOPE, asPost, newDpopKey, pkce, randomId, resolveAccount } from "@/lib/bluesky-oauth.server";

const NO_STORE = { headers: { "cache-control": "no-store" } };
const notFound = () => Response.json({ error: "Workspace not found." }, { status: 404 });
const forbidden = () => Response.json({ error: "Only workspace owners and admins can change integrations." }, { status: 403 });
const db = (context) => context.getBase44().asServiceRole.entities.Integration;
const shape = (r) => ({ provider: r.provider, account: r.account || "", connectedAt: r.connected_at || r.created_date });

async function list(context, workspaceId) {
  const rows = await db(context).filter({ workspace_id: workspaceId }, "connected_at", 100);
  return rows.filter((r) => byId(r.provider)).map(shape);
}

// Integrations of one workspace. The workspace id from the browser is only used after checking membership;
// credentials are checked against the platform before saving and never leave the server.
export const Route = createFileRoute("/api/integrations")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const m = await membership(context, user, new URL(request.url).searchParams.get("ws"));
        if (!m) return notFound();
        const [integrations,paused]=await Promise.all([list(context,m.workspace.id),context.getBase44().entities.IntegrationGuide.filter({disabled:true},'-updated_date',100)]);
        const refresh=new URL(request.url).searchParams.get('pane')==='1';
        return Response.json({integrations,paused:paused.map(g=>g.provider),canManage:canManage(m.role),catalog:publicCatalog(),...(refresh?{pane:integrationsPane()}: {})},NO_STORE);
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 8000);
        if (!body) return badRequest();
        const m = await membership(context, user, body.ws);
        if (!m) return notFound();
        if (!canManage(m.role)) return forbidden();
        const p = byId(body.provider);
        if (!p) return badRequest("Unknown integration.");

        if (body.action === "disconnect") {
          await db(context).deleteMany({ workspace_id: m.workspace.id, provider: p.id });
          return Response.json({ integrations: await list(context, m.workspace.id) }, NO_STORE);
        }

        const [policy]=await context.getBase44().entities.IntegrationGuide.filter({provider:p.id},'-updated_date',1);
        if(policy?.disabled)return Response.json({error:'New connections are paused by the administrator.'},{status:403});
        if (p.mode === "oauth") {
          const op = PROVIDERS[p.id], cred = op && credentials(op);
          if (!cred) return Response.json({ error: p.id === 'pinterest' ? 'Pinterest requires a numeric App ID and app secret. Contact the app administrator.' : `${p.name} will be available soon.` }, { status: 503 });
          const state = randomToken(24), verifier = randomToken(48);
          const url=await authorizeUrl(p.id,op,cred,state,verifier);
          if(p.id==='linkedin'){
            const probe=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(4000)}).catch(()=>null);
            if(probe && [200,400].includes(probe.status) && /redirect_uri does not match|redirect uri is not registered/i.test(await probe.text()))return Response.json({error:'LinkedIn has not registered this return address. Copy it from the setup guide into LinkedIn Developers → Auth → Authorized redirect URLs, then retry.'},{status:409,...NO_STORE});
          }
          await db(context).create({
            workspace_id: m.workspace.id,
            provider: `oauth_state:${state}`,
            config: { provider: p.id, ws_id: m.workspace.id, redirect_uri: redirectUri(p.id), lang: typeof body.lang==='string'?body.lang.slice(0,2):'en' },
            secret: verifier,
            connected_by: user.id,
            connected_at: new Date().toISOString(),
          });
          return Response.json({ url }, NO_STORE);
        }

        // Mastodon OAuth flow initiation
        if (p.id === "mastodon") {
          const rawInst = String(body.values?.instance || "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^@[^@]+@/, "");
          if (!rawInst || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(rawInst)) {
            return Response.json({ error: "Please enter a valid instance domain (e.g. mastodon.social)." }, { status: 422 });
          }
          let instInfo;
          try {
            const check = await fetch(`https://${rawInst}/api/v1/instance`, { signal: AbortSignal.timeout(7000), headers: { "user-agent": "UseWok" } });
            if (!check.ok) throw new Error();
            instInfo = await check.json();
          } catch {
            return Response.json({ error: `Cannot reach Mastodon instance https://${rawInst}. Verify the domain.` }, { status: 422 });
          }

          const callbackUrl = redirectUri('mastodon');
          let appClient = null;
          const [savedApp] = await db(context).filter({ workspace_id: "_system_", provider: `masto_app:${rawInst}` }, "-created_date", 1);
          if (savedApp?.config?.redirect_uri === callbackUrl && savedApp.config.client_id && savedApp.secret) {
            appClient = { client_id: savedApp.config.client_id, client_secret: savedApp.secret };
          } else {
            try {
              const reg = await fetch(`https://${rawInst}/api/v1/apps`, {
                method: "POST",
                headers: { "content-type": "application/json", "user-agent": "UseWok" },
                body: JSON.stringify({
                  client_name: "UseWok",
                  redirect_uris: callbackUrl,
                  scopes: "read write:statuses write:media",
                  website: APP_URL,
                }),
                signal: AbortSignal.timeout(8000),
              });
              if (!reg.ok) throw new Error("Registration rejected by instance");
              const regData = await reg.json();
              appClient = { client_id: regData.client_id, client_secret: regData.client_secret };
              await db(context).create({
                workspace_id: "_system_",
                provider: `masto_app:${rawInst}`,
                account: rawInst,
                config: { client_id: regData.client_id, redirect_uri: callbackUrl },
                secret: regData.client_secret,
                connected_by: user.id,
                connected_at: new Date().toISOString(),
              });
            } catch (err) {
              return Response.json({ error: `Unable to register app on ${rawInst}: ${err.message}` }, { status: 422 });
            }
          }

          const stateNonce = randomToken(24);
          await db(context).create({
            workspace_id: m.workspace.id,
            provider: `oauth_state:${stateNonce}`,
            account: rawInst,
            config: { provider: 'mastodon', redirect_uri: callbackUrl, instance: rawInst, user_id: user.id, client_id: appClient.client_id, ws_id: m.workspace.id },
            secret: appClient.client_secret,
            connected_by: user.id,
            connected_at: new Date().toISOString(),
          });

          const authUrl = `https://${rawInst}/oauth/authorize?client_id=${encodeURIComponent(appClient.client_id)}&scope=${encodeURIComponent("read write:statuses write:media")}&redirect_uri=${encodeURIComponent(callbackUrl)}&response_type=code&state=${encodeURIComponent(stateNonce)}`;
          return Response.json({ redirectUrl: authUrl }, NO_STORE);
        }

        // Bluesky OAuth flow initiation
        if (p.id === "bluesky") {
          const rawHandle = String(body.values?.handle || "").trim().replace(/^@/, "");
          if (!rawHandle || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(rawHandle)) {
            return Response.json({ error: "Please enter your Bluesky handle (e.g. brand.bsky.social)." }, { status: 422 });
          }

          try {
            const acct = await resolveAccount(rawHandle);
            const dpop = await newDpopKey(), { verifier, challenge } = await pkce(), state = randomId(24);
            const par = await asPost(acct.par, {
              response_type: "code", redirect_uri: BSKY_REDIRECT, scope: BSKY_SCOPE, state,
              code_challenge: challenge, code_challenge_method: "S256", login_hint: rawHandle,
            }, dpop, acct.issuer);
            await db(context).create({
              workspace_id: m.workspace.id,
              provider: `oauth_state:${state}`,
              account: rawHandle,
              config: { ...acct, provider: "bluesky", handle: rawHandle, ws_id: m.workspace.id, nonce: par.nonce },
              secret: JSON.stringify({ verifier, dpop }),
              connected_by: user.id,
              connected_at: new Date().toISOString(),
            });
            return Response.json({ redirectUrl: `${acct.authorize}?client_id=${encodeURIComponent(BSKY_CLIENT_ID)}&request_uri=${encodeURIComponent(par.data.request_uri)}` }, NO_STORE);
          } catch (e) {
            return Response.json({ error: e.message || "Bluesky could not be reached." }, { status: 422 });
          }
        }

        const values = {};
        for (const f of p.fields) {
          const v = body.values?.[f.name];
          if (v !== undefined && (typeof v !== "string" || v.length > (f.secret ? 6000 : 600))) return badRequest("Invalid value.");
          values[f.name] = v || "";
        }
        let result;
        try {
          if(p.id==='webflow'&&typeof body.webflowField==='string')values.bodyField=body.webflowField.slice(0,150);
          result = await VERIFY[p.id](values);
          if(p.id==='webflow'&&result.choices)return Response.json({choices:result.choices},NO_STORE);
        } catch (e) {
          return Response.json({ error: e.message || "These details could not be checked." }, { status: 422 });
        }
        const row = { workspace_id: m.workspace.id, provider: p.id, account: String(result.account).slice(0, 120), config: result.config, secret: result.secret, connected_by: user.id, connected_at: new Date().toISOString() };
        const [prev] = await db(context).filter({ workspace_id: m.workspace.id, provider: p.id }, "-created_date", 1);
        if (prev) await db(context).update(prev.id, row);
        else await db(context).create(row);
        return Response.json({ integrations: await list(context, m.workspace.id) }, NO_STORE);
      },
    },
  },
});