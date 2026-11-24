// Agent API: authenticated, scoped, idempotent access to the universal deliverables table.
// Auth: Authorization: Bearer <agent key> (hashed, scoped, revocable — see agent-keys).
// All routes accept an optional /v1 prefix (versioned API).
// Read routes (GET) — a key reads only the types its write scopes cover:
//   GET   /workspaces                      list paid campaigns with progress counts
//   GET   /workspaces/:id                  one campaign: window, status, progress by status/phase
//   GET   /workspaces/:id/deliverables     items (articles, posts, directories) ?type=&status=
//   GET   /workspaces/:id/instructions     client specifics (submitted snapshot or draft)
//   GET   /workspaces/:id/reviews          validations and correction requests
//   GET   /workspaces/:id/feedback         customer ratings and comments (1-5)
//   GET   /deliverables/:id                one item
// Write routes:
//   POST  /deliverables                 create or return existing (idempotency_key)
//   PATCH /deliverables/:id             update (content changes bump the version and clear approval)
//   POST  /deliverables/:id/submit-review  hand a draft to the customer (status needs_review)
//   POST  /deliverables/:id/schedule    { planned_at } — only for approved items
//   POST  /deliverables/:id/publish     mark published/live with public_url (alias: /published)
//                                       customer-visible content requires customer approval first
//   POST  /report                       { deliverable_id, status, public_url, destinations?: [{platform:"x"|"linkedin"|..., url}] } — simplest publication report
//   POST  /webhooks/automation          { action: "create"|"update"|"publish", ... } for Make/n8n/Zapier
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.23.8";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { agentCanAccessWorkspace, agentCanReadDirectory, usableAgentOrder, duplicateMatchesWorkspace } from "../_shared/agent-access.js";
import { directoryIdentity, directoryUrl } from "../_shared/directory-rules.js";
import { campaignProductionContext, productionInstructions } from "../_shared/campaign-context.js";
import { approvedForPublication, editorialChanged, placementEvidence } from "../_shared/delivery-rules.js";
import {automationLaunched} from '../_shared/automation-rules.js';
import { enrichAgentError, workspaceInactiveReason } from '../_shared/agent-errors.js';
import {canonicalRequest,receiptReplay,reportedDestinations} from '../_shared/delivery-receipt.js';
import {publicPublicationUrl,deliveryRegression} from '../_shared/publication-evidence.js';
import {safeDirectoryFetch} from '../_shared/directory-fetch.ts';

const cors = {
  ...corsHeaders,
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });

const TYPES = ["directory","backlink","editorial_article","aeo_article","seo_article","long_term_seo","linkedin_post","x_post","youtube_video","youtube_short","buyer_placement","monthly_report","campaign_visual"] as const;
const CATEGORY: Record<string, string> = {
  directory: "authority", backlink: "authority", editorial_article: "editorial",
  buyer_placement: "editorial", monthly_report: "editorial", campaign_visual: "editorial",
  aeo_article: "aeo_seo", seo_article: "aeo_seo", long_term_seo: "aeo_seo",
  linkedin_post: "social", x_post: "social", youtube_video: "social", youtube_short: "social",
};
const CHANNEL: Record<string, string> = { linkedin_post: "linkedin", x_post: "x", youtube_video: "youtube", youtube_short: "youtube" };
const SCOPE: Record<string, string> = { authority: "placements:write", editorial: "editorial:write", aeo_seo: "editorial:write", social: "social:write" };
const requiresCustomerReview = (type: string) => ["editorial", "aeo_seo", "social"].includes(CATEGORY[type]);
const scopeFor = (type: string) => type.startsWith("youtube_") ? "youtube:write" : SCOPE[CATEGORY[type]];
const STATUSES = ["planned","processing","failed","cancelled","preparing","drafting","submitted","in_review","needs_review","approved","scheduled","published","live","rejected"] as const;
const publicUrl = z.string().url().max(2000).refine((v) => ["http:", "https:"].includes(new URL(v).protocol), "HTTP(S) URL required");
const url = publicUrl.nullable().optional();

const Fields = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(5000).nullable().optional(),
  intro: z.string().max(5000).nullable().optional(),
  status: z.enum(STATUSES).optional(),
  content: z.string().max(400000).nullable().optional(),
  public_url: url, review_url: url, image_url: url,
  metadata: z.record(z.unknown()).optional(),
  needs_review: z.boolean().optional(),
  published_at: z.string().datetime().optional(),
  planned_at: z.string().datetime().nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
});
const Create = Fields.extend({ workspace_id: z.string().uuid(), type: z.enum(TYPES), idempotency_key: z.string().min(1).max(200) });
const Update = Fields.partial();
// Exact places where an item went live (e.g. x + linkedin for a post, the directory listing URL).
const Destination = z.object({ platform: z.string().trim().min(1).max(60).transform((v) => v.toLowerCase()), url: publicUrl });
// repost:true replaces an existing publication URL (correction, link update); the old URL stays in metadata.public_url_history.
const Publish = z.object({ public_url: publicUrl.refine(publicPublicationUrl,'A stable public publication URL is required'), status: z.enum(["published", "live"]).optional(), destinations: z.array(Destination).max(20).optional(), published_at: z.string().datetime().optional(), repost: z.boolean().optional() });
const normalizeIntro = (fields: Record<string, unknown>) => { const { intro, ...rest } = fields; return intro === undefined ? rest : { ...rest, description: intro }; };

async function sha256(v: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))), (b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;
}

async function handle(req: Request, ctx: { reason?: string }): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const backendUrl = Deno.env.get("SUPABASE_URL");
  const serverKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!backendUrl || !serverKey) return json({ success: false, error: "Agent API unavailable." }, 503);
  const db = createClient(backendUrl, serverKey, { auth: { persistSession: false } });

  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (given.length < 32) return json({ success: false, error: "Unauthorized" }, 401);
  const { data: agent } = await db.from("agent_api_keys").select("id,name,key_hash,scopes,workspace_ids,expires_at,revoked_at").eq("key_prefix", given.slice(0, 20)).maybeSingle();
  if (!agent || agent.revoked_at || (agent.expires_at && new Date(agent.expires_at) <= new Date()) || !same(await sha256(given), agent.key_hash)) {
    return json({ success: false, error: "Unauthorized" }, 401);
  }
  await db.from("agent_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", agent.id);

  const path = new URL(req.url).pathname.replace(/^.*\/agent-api/, "").replace(/^\/v1(?=\/|$)/, "").replace(/\/+$/, "");
  const directoryMatch = req.method === 'GET' ? path.match(/^\/workspaces\/([0-9a-f-]{36})\/directory$/) : null;
  if (directoryMatch) {
    const workspaceId = directoryMatch[1];
    if (!agentCanReadDirectory(agent, workspaceId)) return json({ success: false, error: 'Workspace access denied.' }, 403);
    const { data: order, error: orderError } = await db.from('orders').select('id,organization_id,customer_id,status,archived_at').eq('id',workspaceId).maybeSingle();
    if(orderError) return json({success:false,error:'Workspace lookup unavailable.'},503);
    if(!order || !usableAgentOrder(order)) return json({success:false,error:'Unknown or inactive workspace'},404);
    const { data: org } = await db.from('organizations').select('website_url').eq('id',order.organization_id).maybeSingle();
    const identity = directoryIdentity(org?.website_url || '');
    const { data: listing, error: listingError } = identity ? await db.from('client_directory_listings').select('slug,status').eq('source_key',identity.source_key).maybeSingle() : {data:null,error:null};
    const { data: job, error: jobError } = await db.from('client_directory_jobs').select('status').eq('order_id',order.id).maybeSingle();
    if(listingError || jobError) return json({success:false,error:'Directory lookup unavailable.'},503);
    return json({success:true,workspace_id:order.id,directory_status:listing?.status || job?.status || 'not_queued',directory_url:listing?.status==='published'?directoryUrl(listing.slug):null});
  }
  const readTypes = Object.keys(CATEGORY).filter((t) => agent.scopes.includes(scopeFor(t)));
  if (!readTypes.length) return json({ success: false, error: "This credential has no workspace delivery permissions." }, 403);
  const activeWorkspace = async (workspaceId: string) => {
    if (!agentCanAccessWorkspace(agent, workspaceId)) { ctx.reason = "workspace_not_found"; return null; }
    const { data } = await db.from("orders").select("*").eq("id", workspaceId).maybeSingle();
    if (!data || data.status !== "paid" || data.archived_at || !automationLaunched(data)) { ctx.reason = workspaceInactiveReason(data); return null; }
    const {data:eligible,error}=await db.rpc('automation_order_eligible',{_workspace_id:workspaceId});
    if (error) { ctx.reason = "unavailable"; return null; }
    if (!eligible) { ctx.reason = "workspace_not_eligible"; return null; }
    return data;
  };
  // Actual reports can exceed the planned list; the server deduplicates by real directory identity.
  const directoryReport = req.method === 'POST' ? path.match(/^\/workspaces\/([0-9a-f-]{36})\/placements$/) : null;
  if (directoryReport) {
    if (!agentCanAccessWorkspace(agent, directoryReport[1]) || !agent.scopes.includes('placements:write')) return json({error:'Workspace access denied.'},403);
    const p = z.object({directory_name:z.string().trim().min(1).max(120),directory_url:publicUrl,status:z.enum(['submitted','delivered','verified']),proof_url:url,proof_note:z.string().max(5000).nullable().optional()}).strict().safeParse(await req.json().catch(()=>null));
    if (!p.success) return json({error:'Actual directory name, URL and submission status required.'},400);
    if (!placementEvidence(p.data.status,p.data.proof_url,p.data.proof_note)) return json({error:'A genuine publication URL is required.'},400);
    const {data,error} = await db.rpc('record_agent_directory',{_agent_id:agent.id,_order_id:directoryReport[1],_name:p.data.directory_name,_website_url:p.data.directory_url,_status:p.data.status,_proof_url:p.data.proof_url??null,_proof_note:p.data.proof_note??null});
    return error ? json({error:error.message},403) : json(data);
  }
  const placementList=req.method==='GET'?path.match(/^\/workspaces\/([0-9a-f-]{36})\/placements$/):null;
  const placementPatch=req.method==='PATCH'?path.match(/^\/placements\/([0-9a-f-]{36})$/):null;
  if(placementList||placementPatch){
    if(!agent.scopes.includes('placements:write'))return json({error:'Placement permission required.'},403);
    if(placementList){
      if(!await activeWorkspace(placementList[1]))return json({error:'Unknown or unlaunched workspace.'},403);
      const {data,error}=await db.from('order_delivery_items').select('id,title,description,status,phase,proof_url,proof_note,resource_snapshot,scheduled_for,updated_at').eq('order_id',placementList[1]).neq('status','cancelled').limit(500);
      return error?json({error:'Placements unavailable.'},503):json({success:true,workspace_id:placementList[1],placements:data||[]});
    }
    const {data:current}=await db.from('order_delivery_items').select('id,order_id,status,updated_at,proof_url,proof_note,resource_snapshot').eq('id',placementPatch?.[1]).maybeSingle();
    // Receiving evidence is not starting production: accept genuine callbacks even during a pause.
    const {data:order}=current&&agentCanAccessWorkspace(agent,current.order_id)?await db.from('orders').select('id,customer_id,status,archived_at,brief_locked_at,automation_prepared_at,automation_test').eq('id',current.order_id).maybeSingle():{data:null};
    if(!current||!usableAgentOrder(order)||!order.brief_locked_at||!order.automation_prepared_at)return json({error:'Unknown or unlaunched placement.'},403);
    // Publishing Control may also sync its own plan: planned date and the real directory it chose (name + site URL).
    const parsed=z.object({title:z.string().trim().min(1).max(300).optional(),status:z.enum(['scheduled','in_progress','submitted','delivered','verified']).optional(),proof_url:url,proof_note:z.string().max(5000).nullable().optional(),scheduled_for:z.string().datetime().optional(),directory_name:z.string().trim().min(1).max(120).optional(),directory_url:publicUrl.optional(),expected_updated_at:z.string().optional()}).strict().safeParse(await req.json().catch(()=>null));
    if(!parsed.success)return json({error:'Invalid placement update.'},400);
    const {expected_updated_at,directory_name,directory_url,...patch}=parsed.data;
    if(expected_updated_at&&expected_updated_at!==current.updated_at)return json({error:'Placement changed. Reload before saving.'},409);
    if(!placementEvidence(patch.status||current.status,patch.proof_url===undefined?current.proof_url:patch.proof_url,patch.proof_note===undefined?current.proof_note:patch.proof_note))return json({error:'A genuine publication link or verification record is required.'},400);
    if(order.automation_test&&['delivered','verified'].includes(patch.status||''))return json({error:'Test campaigns cannot report external publication.'},409);
    const snapshot=directory_name||directory_url?{...(current.resource_snapshot||{}),...(directory_name?{name:directory_name}:{}),...(directory_url?{website_url:directory_url}:{})}:undefined;
    const doneNow=['submitted','delivered','verified'].includes(patch.status||'')&&patch.status!==current.status?new Date().toISOString():undefined;
    const {data:saved,error}=await db.from('order_delivery_items').update({...patch,...(snapshot?{resource_snapshot:snapshot}:{}),...(directory_name&&!patch.title?{title:directory_name}:{}),phase:patch.status==='in_progress'?'preparing_submission':patch.status==='submitted'?'submitted':['delivered','verified'].includes(patch.status||'')?'live':undefined,completed_at:doneNow}).eq('id',current.id).eq('updated_at',current.updated_at).select('id,status,proof_url,scheduled_for,resource_snapshot,updated_at').maybeSingle();
    if(error)return json({error:'Placement update unavailable.'},500);if(!saved)return json({error:'Placement changed. Reload before saving.'},409);
    return json({success:true,placement:saved,workspace_updated:true});
  }
  // Ready-to-do work for this key: the agent only needs deliverable_id, then reports public_url.
  if (path === "/tasks" && req.method === "GET") {
    const allowed = Object.keys(CATEGORY).filter((t) => agent.scopes.includes(scopeFor(t)));
    let activeQuery = db.from("orders").select("*").eq("status", "paid").is("archived_at", null).not('brief_locked_at','is',null).not('automation_prepared_at','is',null);
    if (agent.workspace_ids !== null) activeQuery = activeQuery.in("id", agent.workspace_ids.length ? agent.workspace_ids : ["00000000-0000-0000-0000-000000000000"]);
    const { data: workspaces } = await activeQuery.limit(1000);
    const checks=await Promise.all((workspaces||[]).filter(o=>automationLaunched(o)&&agentCanAccessWorkspace(agent,o.id)).map(async o=>{const {data,error}=await db.rpc('automation_order_eligible',{_workspace_id:o.id});return !error&&data?o:null;}));
    const eligible=checks.filter(Boolean);
    const ids = eligible.map((o) => o.id);
    if (!ids.length) return json({ success: true, tasks: [] });
    const { data: rows } = await db.from("deliverables").select("id,workspace_id,type,category,title,content,description,image_url,metadata,planned_at,status,version,approved_version")
      .in("workspace_id", ids)
      .in("type", allowed).in("status", ["planned", "preparing", "processing", "drafting", "approved", "scheduled", "failed"])
      .lte("planned_at", new Date(Date.now() + 864e5).toISOString()).order("planned_at").limit(50);
    const taskIds = [...new Set((rows || []).map(d => d.workspace_id))];
    const [{ data: briefs, error: briefError }, { data: instructions, error: instructionError }] = taskIds.length ? await Promise.all([
      db.from("brand_briefs").select("order_id,data,updated_at").in("order_id", taskIds),
      db.from("client_instructions").select("order_id,data,submitted_data,revision,submitted_at").in("order_id", taskIds),
    ]) : [{ data: [], error: null }, { data: [], error: null }];
    if (briefError || instructionError) return json({ success: false, error: "Campaign direction could not be loaded." }, 503);
    const qa = await questionnaireFor(db, taskIds);
    return json({ success: true, tasks: (rows || []).map((d) => ({
      deliverable_id: d.id, task_type: d.type === "campaign_visual" ? "deliver_visual" : d.type === "monthly_report" ? "deliver_report" : d.type === "buyer_placement" ? "publish_article" : d.type.includes("article") || d.type === "long_term_seo" ? "publish_article" : d.type.startsWith("youtube") ? "publish_video" : d.category === "authority" || ["directory", "backlink"].includes(d.type) ? "submit_placement" : "publish_post",
      title: d.title, intro: d.description, content: d.content ?? null, image_url: d.image_url, planned_at: d.planned_at, status: d.status, version:d.version, approved_version:d.approved_version,
      workspace_id: d.workspace_id,
      test_mode:eligible.find(o=>o.id===d.workspace_id)?.automation_test===true,
      production_key:`${d.workspace_id}:${d.id}:v${d.version}`,
      campaign_context: campaignProductionContext(briefs?.find(b => b.order_id === d.workspace_id)?.data, productionInstructions(instructions?.find(i => i.order_id === d.workspace_id)), { brief_updated_at: briefs?.find(b => b.order_id === d.workspace_id)?.updated_at, revision: instructions?.find(i => i.order_id === d.workspace_id)?.revision ?? 0, submitted_at: instructions?.find(i => i.order_id === d.workspace_id)?.submitted_at }, qa[d.workspace_id], eligible.find(o => o.id === d.workspace_id)),
      destination: (d.metadata as any)?.destination_url ?? (d.metadata as any)?.destination ?? null,
      callback_action: "report_publication", callback: { method: "POST", path: "/report", body: { deliverable_id: d.id, public_url: "https://..." } },
    })) });
  }
  // ---- Read routes (GET): campaigns, items, client specifics, reviews, progress ----
  const wsMatch = path.match(/^\/workspaces(?:\/([0-9a-f-]{36})(\/deliverables|\/instructions|\/reviews|\/feedback|\/directory)?)?$/);
  if (req.method === "GET" && wsMatch) {
    const [, wsId, sub] = wsMatch;
    if (!wsId) {
      let orderQuery = db.from("orders").select("id,status,fulfillment_status,starts_at,ends_at,purchased_at,products(name,code)")
        .eq("status", "paid").is("archived_at", null).order("purchased_at", { ascending: false }).limit(100);
      if (agent.workspace_ids !== null) orderQuery = orderQuery.in("id", agent.workspace_ids.length ? agent.workspace_ids : ["00000000-0000-0000-0000-000000000000"]);
      const { data: orders } = await orderQuery;
      const ids = (orders || []).map((o: any) => o.id);
      const { data: dels } = ids.length ? await db.from("deliverables").select("workspace_id,status").in("workspace_id", ids).in("type", readTypes) : { data: [] };
      const progress: Record<string, { total: number; done: number }> = {};
      for (const d of dels || []) {
        const p = (progress[d.workspace_id] ??= { total: 0, done: 0 });
        p.total += 1; if (["published", "live"].includes(d.status)) p.done += 1;
      }
      return json({ success: true, workspaces: (orders || []).map((o: any) => ({
        workspace_id: o.id, product: o.products?.code ?? null, product_name: o.products?.name ?? null,
        status: o.status, fulfillment_status: o.fulfillment_status,
        starts_at: o.starts_at, ends_at: o.ends_at, purchased_at: o.purchased_at,
        progress: progress[o.id] ?? { total: 0, done: 0 },
      })) });
    }
    if (!agentCanAccessWorkspace(agent, wsId)) return json({ success: false, error: "Workspace access denied." }, 403);
    const { data: order } = await db.from("orders").select("id,organization_id,customer_id,status,fulfillment_status,starts_at,ends_at,purchased_at,auto_approve_content,review_mode_chosen_at,brief_locked_at,automation_test,products(name,code)")
      .eq("id", wsId).eq("status", "paid").is("archived_at", null).maybeSingle();
    if (!usableAgentOrder(order)) return json({ success: false, error: "Unknown or inactive workspace" }, 404);
    if (sub === "/instructions") {
      const { data: ins, error: instructionError } = await db.from("client_instructions").select("data,submitted_data,revision,submitted_at,updated_at").eq("order_id", wsId).maybeSingle();
      const { data: brandBrief, error: briefError } = await db.from("brand_briefs").select("data,updated_at").eq("order_id", wsId).maybeSingle();
      if (briefError || instructionError) return json({ success: false, error: "Campaign direction could not be loaded." }, 503);
      return json({ success: true, workspace_id: wsId, revision: ins?.revision ?? 0, submitted_at: ins?.submitted_at ?? null, updated_at: ins?.updated_at ?? null, instructions: productionInstructions(ins), campaign_context: campaignProductionContext(brandBrief?.data, productionInstructions(ins), { revision: ins?.revision ?? 0, submitted_at: ins?.submitted_at ?? null, brief_updated_at: brandBrief?.updated_at ?? null }, (await questionnaireFor(db, [wsId]))[wsId], order) });
    }
    if (sub === "/feedback") {
      const { data: visible } = await db.from("deliverables").select("id,title").eq("workspace_id", wsId).in("type", readTypes);
      const visibleIds = (visible || []).map((d) => d.id);
      if (!visibleIds.length) return json({ success: true, workspace_id: wsId, feedback: [] });
      const { data: feedback } = await db.from("deliverable_feedback").select("deliverable_id,version,rating,question,comment,created_at")
        .in("deliverable_id", visibleIds).order("created_at", { ascending: false }).limit(200);
      const titles = Object.fromEntries((visible || []).map((d) => [d.id, d.title]));
      return json({ success: true, workspace_id: wsId, feedback: (feedback || []).map((f) => ({ ...f, title: titles[f.deliverable_id] ?? null })) });
    }
    if (sub === "/reviews") {
      const { data: visible } = await db.from("deliverables").select("id").eq("workspace_id", wsId).in("type", readTypes);
      const visibleIds = (visible || []).map((d) => d.id);
      if (!visibleIds.length) return json({ success: true, workspace_id: wsId, reviews: [] });
      const { data: reviews } = await db.from("deliverable_reviews").select("deliverable_id,decision,comment,actor_name,created_at")
        .in("deliverable_id", visibleIds)
        .eq("order_id", wsId).order("created_at", { ascending: false }).limit(200);
      return json({ success: true, workspace_id: wsId, reviews: reviews || [] });
    }
    const dq = db.from("deliverables").select("id,type,category,channel,title,description,status,content,public_url,review_url,image_url,needs_review,customer_feedback,planned_at,published_at,created_at,updated_at,metadata,version,approved_version")
      .eq("workspace_id", wsId).in("type", readTypes.length ? readTypes : ["__none__"]).order("planned_at");
    const q = new URL(req.url).searchParams;
    if (q.get("type")) dq.eq("type", q.get("type"));
    if (q.get("status")) dq.eq("status", q.get("status"));
    const { data: items, error: itemsError } = await dq.limit(500);
    if (itemsError) return json({ success: false, error: "Deliverables could not be loaded." }, 503);
    const [{data: brief, error: briefError}, {data: ins, error: insError}, {data: org, error: orgError}] = await Promise.all([
      db.from("brand_briefs").select("data,updated_at").eq("order_id",wsId).maybeSingle(),
      db.from("client_instructions").select("data,submitted_data,revision,submitted_at").eq("order_id",wsId).maybeSingle(),
      db.from("organizations").select("name,website_url").eq("id",order.organization_id).maybeSingle(),
    ]);
    if (briefError || insError || orgError) return json({success:false,error:"Campaign context could not be loaded."},503);
    const context = campaignProductionContext(brief?.data,productionInstructions(ins),{revision:ins?.revision??0,submitted_at:ins?.submitted_at??null,brief_updated_at:brief?.updated_at??null},(await questionnaireFor(db,[wsId]))[wsId],order);
    const deliverables = (items || []).map(item => ({...item,intro:item.description}));
    if (sub === "/deliverables") return json({ success: true, workspace_id: wsId, campaign_context: context, deliverables });
    const byStatus: Record<string, number> = {}; const byPhase: Record<string, number> = {};
    for (const d of items || []) { byStatus[d.status] = (byStatus[d.status] ?? 0) + 1; }
    const { data: phases } = await db.from("deliverables").select("display_stage").eq("workspace_id", wsId).in("type", readTypes);
    for (const d of phases || []) { const k = d.display_stage || "unknown"; byPhase[k] = (byPhase[k] ?? 0) + 1; }
    const total = (items || []).length;
    const done = (items || []).filter((d: any) => ["published", "live"].includes(d.status)).length;
    return json({ success: true, workspace: {
      workspace_id: order.id, product: (order as any).products?.code ?? null, product_name: (order as any).products?.name ?? null,
      company: org, campaign_context: context,
      status: order.status, fulfillment_status: order.fulfillment_status,
      starts_at: order.starts_at, ends_at: order.ends_at, purchased_at: order.purchased_at,
      progress: { total, done, percent: total ? Math.round((done / total) * 100) : 0, by_status: byStatus, by_stage: byPhase },
      deliverables,
    } });
  }
  // Publication status for one item: what Publishing Control needs to resume or verify a publication.
  const pubMatch = req.method === "GET" ? path.match(/^\/deliverables\/([0-9a-f-]{36})\/publication$/) : null;
  if (pubMatch) {
    const { data: d } = await db.from("deliverables").select("id,workspace_id,type,channel,status,public_url,destinations,published_at,metadata,version,approved_version,updated_at").eq("id", pubMatch[1]).maybeSingle();
    if (!d) return json({ success: false, error: "Deliverable not found" }, 404);
    if (!await activeWorkspace(d.workspace_id)) return json({ success: false, error: "Unknown or unauthorized active workspace." }, 403);
    if (!readTypes.includes(d.type)) return json({ success: false, error: "This key is not allowed to read this type." }, 403);
    const { count: attempts } = await db.from("agent_delivery_receipts").select("deliverable_id", { count: "exact", head: true }).eq("deliverable_id", d.id);
    const meta = (d.metadata || {}) as Record<string, unknown>;
    return json({ success: true, publication: {
      deliverable_id: d.id, status: d.status, platform: d.channel || (d.type.includes("article") || d.type === "long_term_seo" ? "blog" : null),
      public_url: d.public_url, destinations: d.destinations || [], published_at: d.published_at,
      version: d.version, approved_version: d.approved_version,
      ready_to_publish: approvedForPublication(d), attempts: attempts ?? 0,
      last_error: typeof meta.failure_reason === "string" ? meta.failure_reason : null,
      next_retry_at: null, public_url_history: Array.isArray(meta.public_url_history) ? meta.public_url_history : [], updated_at: d.updated_at,
    } });
  }
  const oneMatch = path.match(/^\/deliverables\/([0-9a-f-]{36})$/);
  if (req.method === "GET" && oneMatch) {
    const { data: d } = await db.from("deliverables").select("id,workspace_id,type,category,channel,title,description,status,content,public_url,review_url,image_url,needs_review,customer_feedback,planned_at,published_at,created_at,updated_at,metadata,version,approved_version,destinations")
      .eq("id", oneMatch[1]).maybeSingle();
    if (!d) return json({ success: false, error: "Deliverable not found" }, 404);
    const order = await activeWorkspace(d.workspace_id);
    if (!order) return json({ success: false, error: "Unknown or unauthorized active workspace." }, 403);
    if (!readTypes.includes(d.type)) return json({ success: false, error: "This key is not allowed to read this type." }, 403);
    const { data: reviews } = await db.from("deliverable_reviews").select("decision,comment,actor_name,created_at").eq("deliverable_id", d.id).order("created_at", { ascending: false }).limit(50);
    const [{data: brief,error: be},{data: ins,error: ie}]=await Promise.all([db.from("brand_briefs").select("data,updated_at").eq("order_id",d.workspace_id).maybeSingle(),db.from("client_instructions").select("data,submitted_data,revision,submitted_at").eq("order_id",d.workspace_id).maybeSingle()]);
    if(be||ie)return json({success:false,error:"Campaign context could not be loaded."},503);
    return json({ success: true, deliverable: {...d,intro:d.description}, campaign_context:campaignProductionContext(brief?.data,productionInstructions(ins),{revision:ins?.revision??0,submitted_at:ins?.submitted_at??null,brief_updated_at:brief?.updated_at??null},(await questionnaireFor(db,[d.workspace_id]))[d.workspace_id],order), reviews: reviews || [] });
  }

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return json({ success: false, error: "Invalid JSON" }, 400); }

  let op: "create" | "update" | "publish" | "submit_review" | "schedule"; let id: string | undefined; let returnItem = false;
  let m: RegExpMatchArray | null;
  if (path === "/webhooks/automation" && req.method === "POST") {
    op = body.action as typeof op; id = body.deliverable_id as string | undefined;
    if (!["create", "update", "publish"].includes(op)) return json({ success: false, error: "action must be create, update or publish" }, 400);
    if (op !== "create" && !z.string().uuid().safeParse(id).success) return json({ success: false, error: "deliverable_id required" }, 400);
  } else if (path === "/deliverables" && req.method === "POST") op = "create";
  else if (path === "/report" && req.method === "POST") {
    id = body.deliverable_id as string | undefined;
    if (!z.string().uuid().safeParse(id).success) return json({ success: false, error: "deliverable_id required" }, 400);
    op = ["published", "live"].includes(String(body.status ?? "published")) ? "publish" : "update";
  }
  else if ((m = path.match(/^\/deliverables\/([0-9a-f-]{36})\/publish(ed)?$/)) && req.method === "POST") { op = "publish"; id = m[1]; }
  else if ((m = path.match(/^\/deliverables\/([0-9a-f-]{36})\/submit-review$/)) && req.method === "POST") { op = "submit_review"; id = m[1]; }
  else if ((m = path.match(/^\/deliverables\/([0-9a-f-]{36})\/schedule$/)) && req.method === "POST") { op = "schedule"; id = m[1]; }
  // PATCH /deliverables/:id/status { status:"published", public_url, published_at?, version, repost? } — same rules as /publish, returns the updated item.
  else if ((m = path.match(/^\/deliverables\/([0-9a-f-]{36})\/status$/)) && req.method === "PATCH") {
    if (!["published", "live"].includes(String(body.status))) return json({ success: false, error: 'status must be "published" or "live"; drafts move through submit-review.' }, 400);
    op = "publish"; id = m[1]; returnItem = true;
  }
  else if ((m = path.match(/^\/deliverables\/([0-9a-f-]{36})$/)) && req.method === "PATCH") { op = "update"; id = m[1]; }
  else return json({ success: false, error: "Not found" }, 404);

  const providedKey = body.idempotency_key ?? req.headers.get('Idempotency-Key');
  if(providedKey != null && !z.string().min(1).max(200).safeParse(providedKey).success)return json({success:false,error:'Invalid idempotency key'},400);
  const retryKey = typeof providedKey === 'string' ? providedKey : null;

  if (op === "create") {
    const p = Create.safeParse(body);
    if (!p.success) return json({ success: false, error: p.error.flatten() }, 400);
    const d = { ...p.data, ...normalizeIntro(p.data) };
    if (!agent.scopes.includes(scopeFor(d.type))) return json({ success: false, error: "This key is not allowed to write this type." }, 403);
    const order = await activeWorkspace(d.workspace_id);
    if (!order) return json({ success: false, error: "Unknown or unauthorized active workspace." }, 403);
    const { data: existing } = await db.from("deliverables").select("id,workspace_id,type").eq("idempotency_key", d.idempotency_key).maybeSingle();
    if (existing && !duplicateMatchesWorkspace(existing, d.workspace_id, d.type)) return json({ success: false, error: "Idempotency key conflicts with another item." }, 409);
    if (existing) return json({ success: true, deliverable_id: existing.id, workspace_updated: false, duplicate: true });
    const status = d.status ?? (d.public_url ? "live" : "preparing");
    if(order.automation_test&&(['published','live'].includes(status)||d.public_url))return json({error:'Test campaigns cannot publish externally.'},409);
    if (requiresCustomerReview(d.type) && ["approved","scheduled","published","live"].includes(status)) return json({success:false,error:"Create a draft, then obtain customer approval."},409);
    if (["published", "live"].includes(status) && !d.public_url) return json({ success: false, error: "public_url is required to mark as published or live" }, 400);
    const row = {
      workspace_id: order.id, order_id: order.id, customer_id: order.customer_id,
      category: CATEGORY[d.type], type: d.type, channel: CHANNEL[d.type] ?? null,
      title: d.title, description: d.description ?? null, status, content: d.content ?? null,
      public_url: d.public_url ?? null, review_url: d.review_url ?? null, image_url: d.image_url ?? null,
      metadata: { ...(d.metadata ?? {}), created_by: "agent", created_by_agent: agent.name },
      planned_at: d.planned_at ?? null, notes: d.notes ?? null, agent: agent.name,
      created_by_type: "agent", created_by_id: agent.id,
      publication_source: d.public_url ? "agent" : null,
      needs_review: d.needs_review ?? status === "needs_review", idempotency_key: d.idempotency_key,
      published_at: d.published_at ?? (["published", "live"].includes(status) ? new Date().toISOString() : null),
    };
    const { data: created, error } = await db.from("deliverables").insert(row).select("id").single();
    if (error) {
      if (error.code === "23505") {
        const { data: again } = await db.from("deliverables").select("id,workspace_id,type").eq("idempotency_key", d.idempotency_key).maybeSingle();
        if (again && duplicateMatchesWorkspace(again, d.workspace_id, d.type)) return json({ success: true, deliverable_id: again.id, workspace_updated: false, duplicate: true });
        return json({ success: false, error: "Idempotency key conflicts with another item." }, 409);
      }
      console.error(error); return json({ success: false, error: "Could not save deliverable" }, 500);
    }
    return json({ success: true, deliverable_id: created.id, workspace_updated: true }, 201);
  }

  if (!id) return json({ success: false, error: "Deliverable ID required." }, 400);
  const { data: current } = await db.from("deliverables").select("id,workspace_id,customer_id,category,type,title,description,image_url,status,content,public_url,published_at,destinations,metadata,version,approved_version,customer_visible").eq("id", id).maybeSingle();
  if (!current) return json({ success: false, error: "Deliverable not found" }, 404);
  if (!await activeWorkspace(current.workspace_id)) return json({ success: false, error: "Unknown or unauthorized active workspace." }, 403);
  if(body.version!==undefined&&body.version!==current.version)return json({success:false,error:'Publication or update refers to an older version. Reload the current version.'},409);
  if (body.workspace_id && body.workspace_id !== current.workspace_id) return json({ success: false, error: "Deliverable does not belong to this workspace" }, 400);
  if (!agent.scopes.includes(scopeFor(current.type))) return json({ success: false, error: "This key is not allowed to write this type." }, 403);
  const {data:activeOrder}=await db.from('orders').select('automation_test,customer_id').eq('id',current.workspace_id).maybeSingle();
  // Owner-operated accounts (manual_fulfillment_accounts): the owner's agent edits live items in place, titles included.
  const {data:manualAccount}=activeOrder?.customer_id?await db.from('manual_fulfillment_accounts').select('user_id').eq('user_id',activeOrder.customer_id).maybeSingle():{data:null};
  const ownerOperated=Boolean(manualAccount);
  const liveItem=['published','live'].includes(current.status)&&Boolean(current.public_url);
  if(activeOrder?.automation_test&&op==='publish')return json({error:'Test campaigns cannot publish externally.'},409);

  const requestHash=await sha256(canonicalRequest({op,body}));
  if (retryKey) {
    const { data: seen,error:receiptError } = await db.from('agent_delivery_receipts').select('request_hash,result').eq('agent_id',agent.id).eq('deliverable_id',current.id).eq('request_key',retryKey).maybeSingle();
    if(receiptError)return json({success:false,error:'Retry receipt unavailable'},503);
    const replay=receiptReplay(seen,requestHash);if(replay)return json(replay,replay.http_status||200);
  }
  let patch: Record<string, unknown>;
  if (op === "submit_review") {
    if(['approved','scheduled','published','live','needs_review'].includes(current.status)&&!editorialChanged(current,body))return json({success:true,duplicate:true,workspace_updated:false,status:current.status,version:current.version});
    // Hand a finished draft to the customer. Only draft-like states can enter review.
    if (!["preparing", "drafting", "processing", "planned", "in_review", "needs_review"].includes(current.status)) {
      return json({ success: false, error: `Cannot submit for review from status "${current.status}".` }, 409);
    }
    if (!current.content) return json({ success: false, error: "Add the content before submitting for review." }, 400);
    patch = { status: "needs_review", needs_review: true, agent: agent.name };
  } else if (op === "schedule") {
    // Scheduling is only allowed for content the customer has explicitly approved.
    const when = z.string().datetime().safeParse(body.planned_at);
    if (!when.success) return json({ success: false, error: "planned_at (ISO datetime) is required" }, 400);
    if (current.status !== "approved" || !approvedForPublication(current)) return json({ success: false, error: "Only the customer-approved current version can be scheduled." }, 409);
    patch = { status: "scheduled", planned_at: when.data, agent: agent.name };
  } else if (op === "publish") {
    const p = Publish.safeParse(body);
    if (!p.success) return json({ success: false, error: p.error.flatten() }, 400);
    if(requiresCustomerReview(current.type)&&body.version===undefined&&current.public_url!==p.data.public_url&&!(ownerOperated&&liveItem))return json({success:false,error:'Current content version is required for a new publication report.'},409);
    // Customer-visible content is never published without explicit customer approval.
    const alreadyPublished=['published','live'].includes(current.status) && current.public_url && (current.customer_visible===false || Number.isInteger(current.version) && current.approved_version===current.version || !['editorial','aeo_seo','social'].includes(current.category));
    if (!approvedForPublication(current) && !alreadyPublished) {
      return json({ success: false, error: "Customer approval is required before publishing this item." }, 409);
    }
    const incoming = p.data.destinations?.length ? p.data.destinations : [{ platform: new URL(p.data.public_url).hostname.replace(/^www\./, ""), url: p.data.public_url }];
    for(const destination of incoming){if(!publicPublicationUrl(destination.url))return json({success:false,error:'Destination is not a stable public URL'},400);try{await safeDirectoryFetch(destination.url,1500000);}catch(e){return json({success:false,error:e instanceof Error?e.message:'Publication URL could not be verified'},422);}}
    const destinations=reportedDestinations(current.destinations,incoming);
    const replacing = p.data.repost === true && current.public_url && current.public_url !== p.data.public_url;
    const now = new Date().toISOString();
    const meta = (current.metadata || {}) as Record<string, unknown>;
    patch = { destinations, public_url: replacing ? p.data.public_url : current.public_url || p.data.public_url, status: p.data.status ?? (current.category === "authority" ? "live" : "published"), published_at: replacing ? (p.data.published_at || now) : current.published_at || p.data.published_at || now, needs_review: false, agent: agent.name, publication_source: "agent", created_by_type: "agent", created_by_id: agent.id };
    if (replacing) patch.metadata = { ...meta, public_url_history: [...(Array.isArray(meta.public_url_history) ? meta.public_url_history : []), { url: current.public_url, published_at: current.published_at, replaced_at: now, replaced_by: agent.name }].slice(-50) };
  } else {
    const p = Update.safeParse(body);
    if (!p.success) return json({ success: false, error: p.error.flatten() }, 400);
    patch = Object.fromEntries(Object.entries(normalizeIntro(p.data)).filter(([, v]) => v !== undefined));
    const regression=deliveryRegression(current,patch);if(regression)return json({success:false,error:regression},409);
    if(!ownerOperated&&editorialChanged(current,patch)&&['approved','scheduled','published','live'].includes(current.status)&&body.version!==current.version)return json({success:false,error:'A protected content revision requires its exact current version.'},409);
    // The purchased plan is immutable: agents write the body, never the planned title or angle.
    // Client personalization influences the content only, never the plan itself.
    if (!ownerOperated && patch.title !== undefined && patch.title !== current.title) {
      // A title shared by several slots in the same workspace is a production defect,
      // not a purchased plan title: the assigned agent may correct it, once, to a title
      // no other slot in this workspace uses. Genuinely unique planned titles stay immutable.
      const {count:shared}=await db.from('deliverables').select('id',{count:'exact',head:true}).eq('workspace_id',current.workspace_id).eq('title',current.title).neq('status','cancelled');
      const {count:taken}=await db.from('deliverables').select('id',{count:'exact',head:true}).eq('workspace_id',current.workspace_id).eq('title',String(patch.title)).neq('status','cancelled');
      if(!shared||shared<2||(taken??0)>0){
        return json({ success: false, error: "The planned title is fixed by the purchased plan. Personalization goes in the content body only." }, 409);
      }
    }
    if (!ownerOperated && patch.description !== undefined && patch.description !== current.description) {
      return json({ success: false, error: "The planned description is fixed by the purchased plan. Personalization goes in the content body only." }, 409);
    }
    if (["approved","scheduled"].includes(String(patch.status))) return json({success:false,error:"Approval belongs to the customer; use the schedule route."},409);
    if (patch.status && ["published", "live"].includes(patch.status as string)) {
      return json({ success: false, error: "Use POST /report with public_url to mark as published or live" }, 400);
    }
    // Content edits create a new version and void any previous approval of the old content.
    if (editorialChanged(current, patch)) {
      patch.version = (current.version ?? 1) + 1;
      patch.approved_version = null;
      // Owner-operated live items stay online at the same address: the new version is the published one.
      if (ownerOperated && liveItem && patch.status === undefined) { patch.approved_version = patch.version; patch.needs_review = false; }
      else if (["approved","scheduled","published","live"].includes(current.status)) { patch.status = "needs_review"; patch.needs_review = true; }
    }
    patch.agent = agent.name;
    patch.created_by_type = "agent";
    patch.created_by_id = agent.id;
    const reason = [body.failure_reason, body.error, body.reason].find((v) => typeof v === "string" && v.trim());
    if (patch.status === "failed" || reason) {
      patch.metadata = { ...((current as any).metadata || {}), ...(patch.metadata as object || {}), failure_reason: String(reason || "No reason provided").slice(0, 1000), failed_at: new Date().toISOString() };
    }
  }
  const { data: saved, error } = await db.rpc('save_agent_delivery',{_agent_id:agent.id,_deliverable_id:current.id,_request_key:retryKey,_request_hash:requestHash,_expected_status:current.status,_expected_version:current.version,_patch:patch});
  if (error) { console.error(error); return json({ success: false, error: "Could not update deliverable" }, 500); }
  if(!saved)return json({success:false,error:'Delivery result unavailable'},503);
  if (returnItem && saved.success) {
    const { data: item } = await db.from("deliverables").select("id,workspace_id,type,channel,title,status,public_url,destinations,published_at,version,approved_version,updated_at").eq("id", current.id).maybeSingle();
    return json({ ...saved, deliverable: item }, 200);
  }
  return json(saved,saved.http_status||200);
}

// Every error carries code, retryable, hint and request_id; unexpected crashes become retryable 500s.

async function questionnaireFor(db: any, wsIds: string[]): Promise<Record<string, unknown>> {
  if (!wsIds.length) return {};
  const { data: os } = await db.from("orders").select("id,customer_id").in("id", wsIds);
  const users = [...new Set((os || []).map((o: any) => o.customer_id).filter(Boolean))];
  if (!users.length) return {};
  const { data: ss } = await db.from("onboarding_sessions").select("user_id,brand_name,brand_url,objective,channels,audience,target_market,answers").in("user_id", users);
  const out: Record<string, unknown> = {};
  for (const o of os || []) { const s = (ss || []).find((x: any) => x.user_id === o.customer_id); if (s) { const { user_id, ...rest } = s; out[o.id] = rest; } }
  return out;
}
Deno.serve(async (req) => {
  const ctx: { reason?: string } = {};
  const requestId = crypto.randomUUID();
  let res: Response;
  try { res = await handle(req, ctx); }
  catch (error) { console.error("agent-api", requestId, error); res = json({ success: false, error: "Unexpected server error" }, 500); }
  if (res.status < 400) { res.headers.set("X-Request-Id", requestId); return res; }
  const body = await res.clone().json().catch(() => ({ error: res.statusText || "Error" }));
  const out = enrichAgentError(res.status, body, { reason: ctx.reason, requestId });
  const headers = new Headers(res.headers);
  headers.set("X-Request-Id", requestId); headers.set("Content-Type", "application/json");
  if (out.retryable && typeof out.retry_after === "number") headers.set("Retry-After", String(out.retry_after));
  return new Response(JSON.stringify(out), { status: res.status, headers });
});
