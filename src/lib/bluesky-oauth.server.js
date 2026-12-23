import { secrets } from "base44:runtime";

// AT Protocol OAuth (confidential client): PAR + PKCE + DPoP + private_key_jwt client authentication.
import { integrationOrigin as APP } from '@/lib/integration-origin';
export const CLIENT_ID = APP + "/oauth/bluesky/client-metadata.json";
export const REDIRECT_URI = APP + "/api/oauth/bluesky/callback";
export const SCOPE = "atproto transition:generic";

const te = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const enc = (o) => b64u(te.encode(JSON.stringify(o)));
export const randomId = (n = 32) => b64u(crypto.getRandomValues(new Uint8Array(n)));

const importPriv = (j) =>
  crypto.subtle.importKey("jwk", { kty: j.kty, crv: j.crv, x: j.x, y: j.y, d: j.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);

async function sign(header, payload, jwk) {
  const input = enc(header) + "." + enc(payload);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await importPriv(jwk), te.encode(input));
  return input + "." + b64u(sig);
}

function clientKey() {
  const raw = secrets.get("BLUESKY_PRIVATE_JWK");
  if (!raw) throw new Error("Bluesky is not configured yet.");
  return JSON.parse(raw);
}

export async function newDpopKey() {
  const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return crypto.subtle.exportKey("jwk", k.privateKey);
}

export async function pkce() {
  const verifier = randomId(48);
  return { verifier, challenge: b64u(await crypto.subtle.digest("SHA-256", te.encode(verifier))) };
}

function clientAssertion(aud) {
  const k = clientKey(), now = Math.floor(Date.now() / 1000);
  return sign({ alg: "ES256", typ: "JWT", kid: k.kid }, { iss: CLIENT_ID, sub: CLIENT_ID, aud, jti: randomId(16), iat: now, exp: now + 300 }, k);
}

function dpopProof(jwk, htm, htu, nonce) {
  const p = { jti: randomId(16), htm, htu, iat: Math.floor(Date.now() / 1000) };
  if (nonce) p.nonce = nonce;
  return sign({ alg: "ES256", typ: "dpop+jwt", jwk: { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y } }, p, jwk);
}

// Authenticated POST to the authorization server; retries once with the server-issued DPoP nonce.
export async function asPost(url, params, dpopJwk, issuer, nonce) {
  for (let i = 0; i < 2; i++) {
    const body = new URLSearchParams({
      ...params,
      client_id: CLIENT_ID,
      client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      client_assertion: await clientAssertion(issuer),
    });
    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", DPoP: await dpopProof(dpopJwk, "POST", url, nonce) },
      body,
    });
    const n = r.headers.get("DPoP-Nonce") || nonce;
    const j = await r.json().catch(() => ({}));
    if (!r.ok && j.error === "use_dpop_nonce" && n && i === 0) { nonce = n; continue; }
    if (!r.ok) throw new Error(j.error_description || j.error || `Bluesky refused the request (${r.status}).`);
    return { data: j, nonce: n };
  }
}

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
  if (!r.ok) throw new Error(`Could not reach ${new URL(url).host}.`);
  return r.json();
}

// handle -> DID -> PDS -> authorization server metadata
export async function resolveAccount(handle) {
  const { did } = await getJson(`https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(handle)}`);
  const doc = did.startsWith("did:web:") ? await getJson(`https://${did.slice(8)}/.well-known/did.json`) : await getJson(`https://plc.directory/${did}`);
  const svc = (doc.service || []).find((s) => s.id === "#atproto_pds" || s.id === `${did}#atproto_pds`);
  if (!svc) throw new Error("No Bluesky server was found for this handle.");
  const pds = svc.serviceEndpoint.replace(/\/$/, "");
  const pr = await getJson(`${pds}/.well-known/oauth-protected-resource`);
  const as = await getJson(`${pr.authorization_servers[0]}/.well-known/oauth-authorization-server`);
  return { did, pds, issuer: as.issuer, par: as.pushed_authorization_request_endpoint, authorize: as.authorization_endpoint, token: as.token_endpoint };
}