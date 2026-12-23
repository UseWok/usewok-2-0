import React from "react";
import DirectoryLibrary from '@/v2/admin-preview/DirectoryLibrary';
import { Trash2 } from "lucide-react";
import { AdminDenied, useAdminGuard } from "@/components/admin/AdminChrome";
import { supabase } from "@/integrations/supabase/client";
import directoryPrompts from "./directory-prompts.json";
import { DIRECTORY_PROMPTS } from "@/lib/ops/directory-prompts.js";
const zipPrompt = (n) => DIRECTORY_PROMPTS[n]?.prompt_template || "";

const REGIONS = ["Global", "United States", "Europe", "United Kingdom"];
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const domainOf = (u) => { try { return new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
const blank = { name: "", website_url: "", submission_url: "", category: "", country: "", region: "Global", language: "en", industry_tags: "", notes: "", active: true, priority: 50, domain_rating: "" };
const PROMPTS = Object.fromEntries((directoryPrompts.directories || []).map((d) => [d.directory, d.current_catalog]));
const catalog = (name) => PROMPTS[name] || null;
async function runDirectory(r, retry) {
  const p = catalog(r.name);
  const { data, error } = await supabase.functions.invoke("directory-automation", {
    body: { resource_id: r.id, retry: !!retry, engine: "browserbase", inference: "cheaper-inference", prompt_template: p?.prompt_template || null, login_instructions: p?.login_instructions || null, category_rules: p?.category_rules || null, workflow_notes: p?.workflow_notes || null },
  });
  if (error) throw error;
  return data;
}

/** Accepts "Name" lines or "Name | URL | Region | Category" lines (auto-detected). */
function parseBulk(text) {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
    const [name, url = "", region = "", category = ""] = line.split("|").map((x) => x.trim());
    const r = REGIONS.find((x) => x.toLowerCase() === region.toLowerCase()) || (region ? region : "Global");
    return { name, website_url: url || null, region: r, category: category || null };
  }).filter((r) => r.name);
}

export default function AdminDirectories() {
  const { allowed } = useAdminGuard();
  const [rows, setRows] = React.useState([]);
  const [form, setForm] = React.useState(blank);
  const [bulk, setBulk] = React.useState("");
  const [preview, setPreview] = React.useState(null);
  const [orders, setOrders] = React.useState([]);
  const [assign, setAssign] = React.useState({ order: "", count: 10, picked: [] });
  const [msg, setMsg] = React.useState("");
  const [edit, setEdit] = React.useState(null);

  const load = React.useCallback(async () => {
    const [{ data }, { data: o }] = await Promise.all([
      supabase.from("delivery_resources").select("*").eq("resource_type", "directory").order("priority", { ascending: false }).order("name"),
      supabase.from("orders").select("id,customer_email,products(name),organizations(name,target_market)").eq("status", "paid").is("archived_at", null).order("created_at", { ascending: false }),
    ]);
    setRows(data || []); setOrders(o || []);
  }, []);
  React.useEffect(() => { if (allowed) load(); }, [allowed, load]);
  if (allowed === false) return <AdminDenied />;

  const isDup = (r, extra = []) => {
    const n = norm(r.name), d = r.website_url ? domainOf(r.website_url) : "", s = r.submission_url ? domainOf(r.submission_url) + r.submission_url : "";
    return [...rows, ...extra].some((x) => (x.normalized_name || norm(x.name)) === n || (d && (x.domain || domainOf(x.website_url || "")) === d) || (s && x.submission_url && domainOf(x.submission_url) + x.submission_url === s));
  };

  const toRecord = (r) => ({ ...r, resource_type: "directory", quality_status: "approved", audience_fit: "both", supported_network: "none" });

  const addOne = async (e) => {
    e.preventDefault(); setMsg("");
    if (!form.name.trim()) return setMsg("Enter a name.");
    if (isDup(form)) return setMsg("This directory already exists.");
    const { error } = await supabase.from("delivery_resources").insert(toRecord({
      ...form, name: form.name.trim(), industry_tags: form.industry_tags.split(",").map((t) => t.trim()).filter(Boolean),
      priority: Number(form.priority) || 50, domain_rating: form.domain_rating === "" ? null : Number(form.domain_rating),
      website_url: form.website_url || null, submission_url: form.submission_url || null, destination_url: form.submission_url || form.website_url || null,
    }));
    if (error) return setMsg("The directory could not be saved.");
    setForm(blank); load();
  };

  const runPreview = () => {
    const parsed = parseBulk(bulk); const fresh = []; const dups = [];
    parsed.forEach((r) => (isDup(r, fresh) ? dups : fresh).push(r));
    setPreview({ fresh, dups, structured: bulk.includes("|") });
  };
  const runImport = async () => {
    const { error } = await supabase.from("delivery_resources").insert(preview.fresh.map((r) => toRecord({ ...r, destination_url: r.website_url })));
    if (error) return setMsg("Import failed.");
    setMsg(`${preview.fresh.length} directories imported.`); setPreview(null); setBulk(""); load();
  };

  const runAssign = async (auto) => {
    if (!assign.order) return setMsg("Choose a workspace.");
    const { data, error } = await supabase.rpc("assign_directories", { _order_id: assign.order, _resource_ids: auto ? null : assign.picked, _count: Number(assign.count) || 10 });
    setMsg(error ? "Assignment failed." : `${data} directories scheduled for this workspace.`);
    setAssign({ ...assign, picked: [] });
  };

  const update = async (id, patch) => { await supabase.from("delivery_resources").update(patch).eq("id", id); load(); };
  const F = (k, label, props = {}) => <label className="uw-ed-field"><span>{label}</span><input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} {...props} /></label>;

  return (
    <div className="uw-admin">
      <header className="uw-ad-bar"><div><p className="uw-ad-eyebrow">Internal</p><h1>Directories and social channels</h1></div></header>
      <main className="uw-ad-main uw-dir">
        <DirectoryLibrary/>
        {msg ? <p className="uw-ad-state">{msg}</p> : null}
        <section><h2>Add a directory</h2>
          <form className="uw-dir-grid" onSubmit={addOne}>
            {F("name", "Name")}{F("website_url", "Website URL", { type: "url" })}{F("submission_url", "Submission URL", { type: "url" })}{F("category", "Category")}
            {F("country", "Country")}
            <label className="uw-ed-field"><span>Region</span><select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></label>
            {F("language", "Language")}{F("industry_tags", "Industry tags (comma separated)")}{F("priority", "Priority (0–100)", { type: "number", min: 0, max: 100 })}{F("domain_rating", "DR (optional)", { type: "number", min: 0, max: 100 })}
            {F("notes", "Notes")}
            <label className="uw-dir-check"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Active</label>
            <button type="submit" className="uw-ad-btn" data-tone="solid">Add directory</button>
          </form>
        </section>

        <section><h2>Bulk import</h2>
          <p className="uw-ad-state">One directory per line, or <code>Name | URL | Region | Category</code>.</p>
          <textarea className="uw-dir-bulk" rows={6} value={bulk} onChange={(e) => { setBulk(e.target.value); setPreview(null); }} placeholder={"Product Hunt\nSaaS Hunt | https://saashunt.com | Global | SaaS"} />
          <div className="uw-ad-actions"><button type="button" className="uw-ad-btn" onClick={runPreview} disabled={!bulk.trim()}>Preview</button>
            {preview ? <button type="button" className="uw-ad-btn" data-tone="solid" onClick={runImport} disabled={!preview.fresh.length}>Import {preview.fresh.length}</button> : null}</div>
          {preview ? <div className="uw-dir-preview"><p><strong>{preview.fresh.length} new</strong> · {preview.dups.length} duplicates · {preview.structured ? "structured" : "simple"} format</p>
            <ul>{preview.fresh.map((r, i) => <li key={`n${i}`}>{r.name}{r.website_url ? ` · ${r.website_url}` : ""} · {r.region}{r.category ? ` · ${r.category}` : ""}</li>)}
              {preview.dups.map((r, i) => <li key={`d${i}`} className="uw-dir-dup">{r.name} — duplicate, skipped</li>)}</ul></div> : null}
        </section>

        <section><h2>Assign to a workspace</h2>
          <div className="uw-dir-grid">
            <label className="uw-ed-field"><span>Workspace</span><select value={assign.order} onChange={(e) => setAssign({ ...assign, order: e.target.value })}><option value="">Choose…</option>
              {orders.map((o) => <option key={o.id} value={o.id}>{o.organizations?.name || o.customer_email || o.id.slice(0, 8)} · {o.products?.name || "Plan"} · {o.organizations?.target_market || "Market not set"}</option>)}</select></label>
            <label className="uw-ed-field"><span>Auto-assign count</span><input type="number" min="1" max="500" value={assign.count} onChange={(e) => setAssign({ ...assign, count: e.target.value })} /></label>
          </div>
          <div className="uw-ad-actions"><button type="button" className="uw-ad-btn" data-tone="solid" onClick={() => runAssign(true)}>Auto assign</button>
            <button type="button" className="uw-ad-btn" onClick={() => runAssign(false)} disabled={!assign.picked.length}>Assign {assign.picked.length} selected</button></div>
          <p className="uw-ad-state">Auto assign matches the customer's market, audience, active status and priority, and skips directories already used for this customer. Work is spread over the plan window in the customer's time zone.</p>
        </section>

        <SocialChannels />
        <div className="uw-ad-table-wrap"><table className="uw-ad-table"><thead><tr><th /><th>Directory</th><th>Region</th><th>Category</th><th>Priority</th><th>DR</th><th>Status</th><th /></tr></thead><tbody>
          {edit ? <tr><td colSpan={8}><p className="uw-ad-state">Prompt · <strong>{edit.name}</strong> — utilisé tel quel par l'agent dès l'enregistrement.</p><textarea className="uw-dir-bulk" rows={14} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /><div className="uw-ad-actions"><button type="button" className="uw-ad-btn" data-tone="solid" onClick={async () => { const { error } = await supabase.from("delivery_resources").update({ default_task_description: edit.text }).eq("id", edit.id); setMsg(error ? "Enregistrement impossible." : "Prompt enregistré."); if (!error) { setEdit(null); load(); } }}>Enregistrer</button><button type="button" className="uw-ad-btn" onClick={() => setEdit({ ...edit, text: zipPrompt(edit.name) })}>Restaurer l'original</button><button type="button" className="uw-ad-btn" onClick={() => setEdit(null)}>Fermer</button></div></td></tr> : null}
          {rows.length === 0 ? <tr><td colSpan={8}>No directories yet.</td></tr> : rows.map((r) => <tr key={r.id}>
            <td><input type="checkbox" aria-label={`Select ${r.name}`} checked={assign.picked.includes(r.id)} onChange={(e) => setAssign({ ...assign, picked: e.target.checked ? [...assign.picked, r.id] : assign.picked.filter((x) => x !== r.id) })} /></td>
            <td><strong>{r.name}</strong>{r.domain ? <div className="uw-ad-slug">{r.domain}</div> : null}{(r.default_task_description || zipPrompt(r.name)) ? <div className="uw-ad-slug">Prompt prêt</div> : <div className="uw-ad-slug">Prompt manquant</div>}</td><td>{r.region}</td><td>{r.category || "—"}</td><td>{r.priority}</td><td>{r.domain_rating ?? "—"}</td>
            <td><button type="button" className="uw-ad-btn" onClick={() => update(r.id, { active: !r.active })}>{r.active ? "Active" : "Inactive"}</button></td>
            <td><div className="uw-dir-row-actions"><button type="button" className="uw-ad-btn" onClick={() => setEdit(edit?.id === r.id ? null : { id: r.id, name: r.name, text: r.default_task_description || zipPrompt(r.name) })}>Prompt</button>{catalog(r.name) ? <button type="button" className="uw-ad-btn" data-tone="solid" onClick={() => runDirectory(r, false).then((d) => setMsg(d?.replay ? `Session ${d.replay}` : "Session lancée.")).catch((e) => setMsg(e.message || "Lancement impossible."))}>Lancer</button> : null}
            {catalog(r.name) ? <button type="button" className="uw-ad-btn" onClick={() => runDirectory(r, true).then(() => setMsg("Relance demandée.")).catch((e) => setMsg(e.message || "Relance impossible."))}>Relancer</button> : null}
            <button type="button" className="uw-ad-btn" data-tone={r.quality_status === "approved" ? "solid" : "danger"} onClick={() => update(r.id, { quality_status: r.quality_status === "approved" ? "rejected" : "approved" })}>{r.quality_status === "approved" ? "Vert" : "Rouge"}</button>
            <button type="button" className="uw-ad-btn" data-tone="danger" aria-label="Delete" onClick={async () => { if (window.confirm(`Delete ${r.name}?`)) { const { error } = await supabase.from("delivery_resources").delete().eq("id", r.id); if (error) setMsg("In use — set it inactive instead."); load(); } }}><Trash2 size={13} /></button></div></td>
          </tr>)}
        </tbody></table></div>
      </main>
      <style>{`.uw-dir section{margin-bottom:28px}.uw-dir h2{font-size:15px;margin:0 0 10px}.uw-dir-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;align-items:end}.uw-dir-grid .uw-ed-field{margin:0}.uw-dir select,.uw-dir-bulk{border:1px solid hsl(var(--border));border-radius:8px;padding:8px 10px;font-size:13px;background:hsl(var(--background));width:100%}.uw-dir select{height:36px;padding:0 10px}.uw-dir-check{display:flex;gap:8px;align-items:center;font-size:13px}.uw-dir-preview{margin-top:10px;font-size:13px}.uw-dir-preview ul{margin:6px 0 0;padding-left:18px;max-height:220px;overflow:auto}.uw-dir-dup{color:hsl(var(--muted-foreground))}.uw-dir-row-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}`}</style>
    </div>
  );
}

function SocialChannels() {
  const [rows, setRows] = React.useState([]);
  const [err, setErr] = React.useState("");
  React.useEffect(() => {
    let alive = true;
    supabase.from("social_channels").select("id,key,name,sort_order,requires_feature").order("sort_order").then(({ data, error }) => {
      if (!alive) return;
      if (error) setErr(error.message);
      else setRows(data || []);
    });
    return () => { alive = false; };
  }, []);
  return (
    <section>
      <h2>Réseaux sociaux</h2>
      <p className="uw-ad-state">Publication Medium et Hashnode via Browserbase + Cheaper Inference uniquement (jamais Browser Use Cloud).</p>
      {err ? <p className="uw-ad-state">{err}</p> : null}
      <div className="uw-ad-table-wrap"><table className="uw-ad-table"><thead><tr><th>Canal</th><th>Clé</th><th>Accès</th></tr></thead><tbody>
        {rows.length === 0 ? <tr><td colSpan={3}>{err ? "—" : "Aucun canal pour l’instant."}</td></tr> : rows.map((c) => (
          <tr key={c.id || c.key}><td><strong>{c.name}</strong></td><td>{c.key}</td><td>{c.requires_feature || "Tous les espaces"}</td></tr>
        ))}
      </tbody></table></div>
    </section>
  );
}