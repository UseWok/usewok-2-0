import React from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import DemoCustomers from "@/v2/admin-preview/DemoCustomers";

async function call(method, body) {
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  if (!t) throw new Error("Session expirée, reconnectez-vous.");
  const res = await fetch("/api/admin/customers", { method, headers: { authorization: `Bearer ${t}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) throw new Error(res.status === 403 ? "Accès réservé aux admins." : "Action impossible.");
  return res.json();
}
const pct = (v) => (v == null ? "—" : `${Math.round(v * 100)} %`);
const num = (v, d = 1) => (v == null ? "—" : Number(v).toFixed(d));
const KINDS = [["article", "Article"], ["social", "Post réseau social"], ["directory", "Annuaire"], ["mention", "Brand mention"]];

function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r[1] || 0));
  return <div className="uw-cu-card"><h3>{title}</h3>{rows.map(([k, v, label]) => <div key={k} className="uw-cu-bar"><span>{k}</span><i style={{ width: `${((v || 0) / max) * 100}%` }} /><b>{label ?? v}</b></div>)}</div>;
}

export default function Customers() {
  const [live, setLive] = React.useState(false);
  return live ? <><button type="button" className="uw-ad-btn" onClick={() => setLive(false)}>Show demo data</button><LiveCustomers /></> : <DemoCustomers showLive={() => setLive(true)} />;
}

function LiveCustomers() {
  const [d, setD] = React.useState(null);
  const [open, setOpen] = React.useState(null);
  const [form, setForm] = React.useState({ kind: "article", title: "", url: "", platform: "", resource_id: "", status: "published", scheduled_for: "" });
  const load = React.useCallback(() => call("GET").then(setD).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => { load(); }, [load]);
  const act = (body, ok) => call("POST", body).then(() => { toast.success(ok); load(); }).catch((e) => toast.error(e.message));
  if (!d) return <p role="status">Chargement des clients…</p>;
  const s = d.stats;
  const add = (user) => {
    const item = { kind: form.kind, title: form.title, status: form.status, url: form.url || null, platform: form.platform || null, resource_id: form.resource_id || null };
    if (form.scheduled_for) item.scheduled_for = new Date(form.scheduled_for).toISOString();
    if (form.kind === "directory" && !item.resource_id) return toast.error("Choisissez un annuaire.");
    act({ action: "add", user, item }, "Livraison ajoutée");
    setForm({ ...form, title: "", url: "" });
  };
  return (
    <div className="uw-cu">
      <h1>Clients</h1>
      <div className="uw-cu-grid">
        <div className="uw-cu-card"><h3>Moyennes (hors admins)</h3>
          <p>Clients <b>{s.count}</b></p><p>Taux de mention <b>{pct(s.mention_rate)}</b></p><p>Sentiment moyen <b>{num(s.sentiment)}</b></p>
          <p>Position moyenne <b>{num(s.position)}</b></p><p>Analyses / client <b>{num(s.scans)}</b></p><p>Réponses IA / client <b>{num(s.responses, 0)}</b></p></div>
        <Bars title="Packs" rows={Object.entries(s.packs)} />
        <Bars title="Taux de mention par client" rows={d.customers.filter((c) => c.mention_rate != null).slice(0, 8).map((c) => [c.email || c.id.slice(0, 8), c.mention_rate, pct(c.mention_rate)])} />
      </div>
      <div className="uw-ad-table-wrap"><table className="uw-ad-table"><thead><tr><th>Client</th><th>Pack</th><th>Analyses</th><th>Mention</th><th>Livraisons</th><th /></tr></thead><tbody>
        {d.customers.length === 0 ? <tr><td colSpan={6}>Aucun client.</td></tr> : d.customers.map((c) => <React.Fragment key={c.id}>
          <tr><td><strong>{c.name || c.email}</strong><div className="uw-ad-slug">{c.email}</div>{c.alias ? <div className="uw-ad-slug">Annuaires : {c.alias} · {({ ready: "prête", creating: "création…", waiting_manual: "action manuelle", error: "erreur" })[c.alias_status] || "en attente"}</div> : null}</td>
            <td><select value={c.pack_override || "auto"} onChange={(e) => act({ action: "pack", user: c.id, pack: e.target.value }, "Pack mis à jour")}>
              <option value="auto">Auto (Stripe) · {c.pack}</option><option value="free">Free</option><option value="starter">Starter</option><option value="pro">Pro</option><option value="business">Business</option></select></td>
            <td>{c.scans}</td><td>{pct(c.mention_rate)}</td><td>{c.deliverables.length}</td>
            <td><button type="button" className="uw-ad-btn" onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? "Fermer" : "Gérer"}</button></td></tr>
          {open === c.id ? <tr><td colSpan={6}>
            <div className="uw-cu-form">
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              {form.kind === "directory"
                ? <select value={form.resource_id} onChange={(e) => setForm({ ...form, resource_id: e.target.value })}><option value="">Annuaire…</option>{d.directories.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
                : <><input placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /><input placeholder="Plateforme (Medium, LinkedIn…)" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} /></>}
              <input type="url" placeholder="URL publiée" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
              <input type="datetime-local" value={form.scheduled_for} onChange={(e) => setForm({ ...form, scheduled_for: e.target.value })} />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="published">Publié</option><option value="scheduled">Planifié</option></select>
              <button type="button" className="uw-ad-btn" data-tone="solid" onClick={() => add(c.id)}>Ajouter</button>
            </div>
            <ul className="uw-cu-list">{c.deliverables.map((x) => <li key={x.id}>
              <span>{new Date(x.scheduled_for).toLocaleDateString()}</span><b>{KINDS.find((k) => k[0] === x.kind)?.[1]}</b><span>{x.title}{x.platform ? ` · ${x.platform}` : ""}</span>
              {x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.url}</a> : <em>—</em>}
              <button type="button" className="uw-ad-btn" onClick={() => act({ action: "update", id: x.id, item: { status: x.status === "published" ? "scheduled" : "published" } }, "Statut mis à jour")}>{x.status === "published" ? "Publié" : "Planifié"}</button>
              <button type="button" className="uw-ad-btn" data-tone="danger" aria-label="Supprimer" onClick={() => act({ action: "delete", id: x.id }, "Supprimé")}><Trash2 size={13} /></button></li>)}</ul>
          </td></tr> : null}
        </React.Fragment>)}
      </tbody></table></div>
      <style>{`.uw-cu h1{font-size:20px;margin:0 0 16px}.uw-cu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:20px}.uw-cu-card{border:1px solid hsl(var(--border));border-radius:10px;padding:14px;font-size:13px}.uw-cu-card h3{font-size:13px;margin:0 0 10px}.uw-cu-card p{display:flex;justify-content:space-between;margin:4px 0}.uw-cu-bar{display:grid;grid-template-columns:110px 1fr 54px;gap:8px;align-items:center;margin:5px 0}.uw-cu-bar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.uw-cu-bar i{height:8px;border-radius:4px;background:#1502cf;min-width:2px}.uw-cu-bar b{text-align:right}.uw-cu select,.uw-cu input{border:1px solid hsl(var(--border));border-radius:8px;height:34px;padding:0 8px;font-size:13px;background:hsl(var(--background))}.uw-cu-form{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.uw-cu-list{list-style:none;margin:0;padding:0;font-size:13px}.uw-cu-list li{display:grid;grid-template-columns:90px 120px 1fr 1fr auto auto;gap:8px;align-items:center;padding:6px 0;border-top:1px solid hsl(var(--border))}.uw-cu-list a{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`}</style>
    </div>
  );
}