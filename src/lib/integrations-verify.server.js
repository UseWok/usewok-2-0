import { verifyHashnode } from '@/lib/hashnode-publish.server';

// Checks the details typed in a connect window against the platform itself before anything is saved.
// Each check returns { account, config, secret } or throws an Error whose message is shown in the window.

const fail = (m) => {
  throw new Error(m);
};

// Only public https addresses: never localhost, a bare IP or an internal name.
export function safeUrl(raw, label = "address") {
  let u;
  try {
    u = new URL(String(raw || "").trim());
  } catch {
    fail(`Enter a valid ${label}, starting with https://.`);
  }
  const h = u.hostname.toLowerCase();
  if (u.username || u.password || u.port || h.endsWith('.')) fail('Enter a public HTTPS address without credentials or a custom port.');
  if (u.protocol !== "https:") fail(`The ${label} must start with https://.`);
  if (!h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || /(^|\.)(localhost|local|internal|lan|home)$/.test(h)) fail(`Enter a public ${label}.`);
  u.hash = "";
  return u;
}

async function call(url, init, what) {
  let res;
  try {
    for (let attempt=0; attempt<3; attempt++) {
      res = await fetch(url, { ...init, redirect: 'manual', signal: AbortSignal.timeout(8000) });
      if ((init.method && what!=='Wix') || ![502,503,504].includes(res.status) || attempt===2) break;
      const retry = Number(res.headers.get('retry-after') || 0);
      if (!Number.isFinite(retry) || retry>3) break;
      await res.body?.cancel();
      await new Promise(resolve=>setTimeout(resolve,Math.max(retry*1000,500*2**attempt)));
    }
  } catch {
    fail(`${what} could not be reached. Check the address and try again.`);
  }
  if (res.status === 401) fail(`${what} could not authenticate the request (401). Check the key and account.`);
  if (res.status === 403) fail(`${what} denied access (403). Check permissions${what==='Wix'?' for this Site ID and enable Read Draft Blog Posts and Manage Blog':''}.`);
  if (res.status === 428 && what==='Wix') fail('Check that Wix Blog is installed and set up on the selected site (428).');
  if (res.status === 429) fail(`${what} is rate limiting requests. Wait before retrying.`);
  if (res.status >= 500) fail(`${what} is temporarily unavailable (${res.status}). Credentials could not be verified. Retry later.`);
  if (!res.ok) fail(`${what} answered with an error (${res.status}). Check the details and try again.`);
  return res.json().catch(() => fail(`${what} did not return API data. Check the address and access settings.`));
}

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const enc = (s) => new TextEncoder().encode(s);

export async function hmac(keyBytes, data) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", key, enc(data));
}

// Ghost Admin API: a short-lived HS256 token signed with the key's secret half.
export async function ghostToken(key) {
  const [id, hex] = key.split(":");
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(enc(JSON.stringify({ alg: "HS256", typ: "JWT", kid: id })));
  const body = b64url(enc(JSON.stringify({ iat: now, exp: now + 300, aud: "/admin/" })));
  const bytes = new Uint8Array(hex.match(/.{2}/g).map((b) => parseInt(b, 16)));
  return `${head}.${body}.${b64url(await hmac(bytes, `${head}.${body}`))}`;
}

const host = (u) => u.hostname.replace(/^www\./, "");

function directory(raw){const u=safeUrl(raw,'article directory');if(u.search)fail('Remove query parameters from the article directory.');return u.href.replace(/\/*$/, '/');}
export const VERIFY = {
  hashnode: verifyHashnode,
  async wordpress({ site, username, password }) {
    const u = safeUrl(site, "site address");
    if (!username?.trim() || !password?.trim()) fail("Enter the username and the application password.");
    const auth = "Basic " + btoa(`${username.trim()}:${password.replace(/\s+/g, "")}`);
    const root=u.origin+u.pathname.replace(/\/+$/,'');
    const me = await call(root+'/wp-json/wp/v2/users/me?context=edit', { headers: { authorization: auth } }, 'WordPress');
    if (!me.id || !me.capabilities?.publish_posts) fail('Verify the WordPress site address and use an author who can publish posts.');
    return { account: host(u), config: { site: root, username: username.trim() }, secret: password.replace(/\s+/g, '') };
  },
  async shopify({ store, token, blogId, author }) {
    const s = String(store || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(s)) fail("Enter your store domain ending in .myshopify.com.");
    if (!token?.trim()) fail("Enter the Admin API access token.");
    if(!/^\d+$/.test(blogId)||!author.trim())fail('Enter the numeric blog ID and author.');
    const id='gid://shopify/Blog/'+blogId;
    const j=await call(`https://${s}/admin/api/2026-10/graphql.json`,{method:'POST',headers:{'content-type':'application/json','x-shopify-access-token':token.trim()},body:JSON.stringify({query:'query($id:ID!){blog(id:$id){handle} shop{primaryDomain{url}} currentAppInstallation{accessScopes{handle}}}',variables:{id}})},'Shopify');
    if(!j.data?.blog?.handle||!j.data.currentAppInstallation?.accessScopes?.some(x=>['write_content','write_online_store_pages'].includes(x.handle)))fail('Check the blog ID and grant blog write access.');
    return {account:s,config:{store:s,blogId:id,author:author.trim(),blog:directory(j.data.shop.primaryDomain.url+'/blogs/'+j.data.blog.handle)},secret:token.trim()};
  },
  async wix({ site_id, key, memberId, blog }) {
    const id = String(site_id || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(id)) fail("Enter the site ID (a 36-character code from your dashboard address).");
    if (!key?.trim()) fail("Enter the API key.");
    const headers = { authorization: key.trim().replace(/^Bearer\s+/i,''), 'wix-site-id': id };
    key = headers.authorization;
    const result = await call('https://www.wixapis.com/blog/v3/draft-posts/query', {method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({query:{paging:{limit:1}}})}, 'Wix');
    if (!Array.isArray(result.draftPosts) && !result.metaData && !result.metadata && !result.pagingMetadata) fail('Wix did not return draft access. Check the Site ID and install Wix Blog.');
    return { account: "Wix site", config: { site_id: id, memberId:memberId.trim()||fail('Enter an author ID.'),blog:directory(blog) }, secret: key.trim() };
  },
  async webflow({token,collection,bodyField,blog}) {
    if(!/^[a-f0-9]{24}$/i.test(collection)||!token.trim())fail('Enter the collection ID and API token.');
    const j=await call('https://api.webflow.com/v2/collections/'+collection,{headers:{authorization:'Bearer '+token.trim()}},'Webflow');
    const rich=(j.fields||[]).filter(f=>f.type==='RichText'&&f.slug&&f.isEditable!==false);
    if(!rich.length)fail('Add an editable Rich Text field to this collection.');
    if(!bodyField){
      if(rich.length>1)return {choices:rich.map(f=>({label:f.displayName||f.slug,value:f.slug}))};
      bodyField=rich[0].slug;
    }
    if(!rich.some(f=>f.slug===bodyField))fail('Choose a Rich Text field from this collection.');
    return {account:j.displayName||collection,config:{collection,bodyField,blog:directory(blog)},secret:token.trim()};
  },
  async framer(values) { return VERIFY.webhook(values); },
  async ghost({ site, key }) {
    const u = safeUrl(site, "Admin API URL");
    if (!/^[0-9a-f]{24}:[0-9a-f]{64}$/i.test(String(key || "").trim())) fail("Enter the Admin API key exactly as Ghost shows it (id:secret).");
    const token = await ghostToken(key.trim());
    await call(new URL("/ghost/api/admin/posts/?limit=1", u.origin), { headers: { authorization: `Ghost ${token}`, "accept-version": "v5.0" } }, "Ghost");
    return { account: host(u), config: { site: u.origin }, secret: key.trim() };
  },
  async sanity({ project, dataset, token, docType, bodyField, blog }) {
    const p = String(project || "").trim(), d = String(dataset || "production").trim();
    if (!/^[a-z0-9]{6,12}$/.test(p)) fail("Enter the project ID (letters and numbers).");
    if (!/^[a-z0-9_-]{1,64}$/.test(d)) fail("Enter the dataset name.");
    if (!token?.trim()) fail("Enter the API token.");
    await call(`https://${p}.api.sanity.io/v2024-01-01/data/query/${d}?query=${encodeURIComponent("count(*[_type == 'post'])")}`, { headers: { authorization: `Bearer ${token.trim()}` } }, "Sanity");
    if(![docType,bodyField].every(k=>/^[a-zA-Z][\w]{0,63}$/.test(k))||['title','slug','publishedAt','constructor','prototype'].includes(bodyField))fail('Check the document type and body field.');
    return { account: `${p} · ${d}`, config: { project:p,dataset:d,docType,bodyField,blog:directory(blog) }, secret: token.trim() };
  },
  async builders({ repo, folder, token, branch, blog }) {
    const r = String(repo || "").trim().replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/$/, "");
    if (!/^[\w.-]+\/[\w.-]+$/.test(r)) fail("Enter the repository as owner/name.");
    const f = String(folder || "").trim().replace(/^\/+|\/+$/g, "");
    if (!/^[\w./-]{1,120}$/.test(f) || f.includes("..")) fail("Enter a folder path such as content/blog.");
    if (!token?.trim()) fail("Enter the GitHub access token.");
    const j = await call(`https://api.github.com/repos/${r}`, { headers: { authorization: `Bearer ${token.trim()}`, accept: "application/vnd.github+json", "user-agent": "UseWok" } }, "GitHub");
    if (j.permissions && !j.permissions.push) fail("This token cannot write to the repository. Give it Contents: read and write.");
    if(!branch.trim()||branch.includes('..')||f.split('/').some(s=>!s||s.startsWith('.')))fail('Check the synchronized branch and articles folder.');
    const ref=await call(`https://api.github.com/repos/${r}/branches/${encodeURIComponent(branch.trim())}`,{headers:{authorization:`Bearer ${token.trim()}`,'user-agent':'UseWok'}},'GitHub');
    if(ref.name!==branch.trim())fail('The synchronized branch was not found.');
    if(!ref.commit?.sha)fail('Check repository Contents access. Publishing requires Read and write.');
    return { account:j.full_name,config:{repo:j.full_name,branch:ref.name,folder:f,blog:directory(blog)},secret:token.trim() };
  },
  async webhook({ endpoint, signing }) {
    const u = safeUrl(endpoint, "webhook address");
    if (String(signing || "").length < 16) fail("The signing secret needs at least 16 characters.");
    const body = JSON.stringify({ type: "usewok.ping", sent_at: new Date().toISOString() });
    const sig = Array.from(new Uint8Array(await hmac(enc(signing), body)), (b) => b.toString(16).padStart(2, "0")).join("");
    let res;
    try {
      res = await fetch(u.href, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(10000), headers: { "content-type": "application/json", "x-usewok-signature": `sha256=${sig}` }, body });
    } catch {
      fail("Your address could not be reached.");
    }
    if (!res.ok) fail(`Your address answered the test event with ${res.status}. It must answer 2xx.`);
    return { account: host(u), config: { endpoint: u.href }, secret: signing };
  },
  async bing({ key }) {
    if (!/^[0-9a-f]{32}$/i.test(String(key || "").trim())) fail("Enter the 32-character API key.");
    const result=await call(`https://ssl.bing.com/webmaster/api.svc/json/GetUserSites?apikey=${key.trim()}`, {}, 'Bing Webmaster Tools');
    if(!result.d?.some(s=>s.IsVerified!==false && s.Url))fail('Verify a site in Bing Webmaster Tools first.');
    return {account:'Choose a site',config:{site:''},secret:key.trim()};
  },
  async mastodon({ instance, token }) {
    const i = String(instance || "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^@[^@]+@/, "");
    const u = safeUrl(`https://${i}`, "server");
    if (!token?.trim()) fail("Enter the access token.");
    const me = await call(new URL("/api/v1/accounts/verify_credentials", u.origin), { headers: { authorization: `Bearer ${token.trim()}` } }, "Mastodon");
    return { account: `@${me.acct || me.username}@${u.hostname}`, config: { instance: u.hostname }, secret: token.trim() };
  },
  async bluesky({ handle, password }) {
    const h = String(handle || "").trim().replace(/^@/, "");
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(h)) fail("Enter your handle, for example you.bsky.social.");
    if (!/^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(String(password || "").trim())) fail("Use an app password (xxxx-xxxx-xxxx-xxxx), not your account password.");
    const s = await call("https://bsky.social/xrpc/com.atproto.server.createSession", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier: h, password: password.trim() }) }, "Bluesky");
    return { account: `@${s.handle || h}`, config: { handle: s.handle || h, did: s.did || "" }, secret: password.trim() };
  },
};