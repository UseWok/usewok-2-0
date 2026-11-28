import { createClient } from "npm:@supabase/supabase-js@2";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";

// Every minute: articles whose URL has not changed for 10 minutes are sent once to IndexNow (Bing and others),
// Bing Webmaster and Google Indexing only when their own keys are configured. Free: no credits are touched.
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const b64u = (b: ArrayBuffer | string) => btoa(typeof b === "string" ? b : String.fromCharCode(...new Uint8Array(b))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

async function googleToken(raw: string) {
  const sa = JSON.parse(raw), now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/indexing", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }))}`;
  const der = Uint8Array.from(atob(String(sa.private_key).replace(/-----[^-]+-----|\s/g, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const jwt = `${unsigned}.${b64u(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)))}`;
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}` });
  const d = await r.json(); if (!r.ok) throw new Error(`google token ${r.status}`); return d.access_token as string;
}

Deno.serve(async (req) => {
  const authFailure = authenticateCronRequest(req);
  if (authFailure) return authFailure;
  const now = new Date().toISOString();
  const { data: rows } = await db.from("brand_studio_items").select("id,user_id,public_url,seo,index_slug,index_due_at").eq("status", "published").not("index_due_at", "is", null).lte("index_due_at", now).limit(50);
  const out: unknown[] = [];
  for (const row of rows || []) {
    // Claim first so a row can never fire twice.
    const { data: claimed } = await db.from("brand_studio_items").update({ index_due_at: null }).eq("id", row.id).eq("index_due_at", row.index_due_at).select("id").maybeSingle();
    if (!claimed || !row.public_url || row.index_slug !== row.seo?.slug) { out.push({ id: row.id, skipped: true }); continue; }
    const url = row.public_url as string;
    const { data: blogs } = await db.from("brand_studio_blogs").select("public_base_url,indexnow_key").eq("user_id", row.user_id);
    const blog = (blogs || []).find((b: any) => url.startsWith(`${b.public_base_url}/`));
    if (!blog?.indexnow_key || !url.startsWith("https://")) { out.push({ id: row.id, skipped: "no_blog" }); continue; }
    const host = new URL(url).host, res: Record<string, number | string> = {};
    try {
      const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key: blog.indexnow_key, keyLocation: `${blog.public_base_url}/${blog.indexnow_key}.txt`, urlList: [url] }) });
      res.indexnow = r.status;
    } catch (e) { res.indexnow = String(e); }
    const bing = Deno.env.get("BING_WEBMASTER_API_KEY");
    if (bing) try { const r = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlbatch?apikey=${encodeURIComponent(bing)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteUrl: `${new URL(url).origin}/`, urlList: [url] }) }); res.bing = r.status; } catch (e) { res.bing = String(e); }
    const google = Deno.env.get("GOOGLE_INDEXING_CREDENTIALS");
    if (google) try { const t = await googleToken(google); const r = await fetch("https://indexing.googleapis.com/v3/urlNotifications:publish", { method: "POST", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" }, body: JSON.stringify({ url, type: "URL_UPDATED" }) }); res.google = r.status; } catch (e) { res.google = String(e); }
    out.push({ id: row.id, url, ...res });
  }
  console.log("blog-indexnow", JSON.stringify(out));
  return Response.json({ ok: true, sent: out });
});
