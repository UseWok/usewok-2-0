import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Bold, Italic, Underline, List, ListOrdered, Quote, Table2, ImagePlus, Link2, Unlink, Undo2, Redo2, Minus, Eye, Trash2, Plus, Search, Copy, Check, KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaPicker, uploadMediaFile } from "@/v2/lib/admin-media";

// Blog & Advertise editor: every article lives in Lovable Cloud and appears on /blog once published.
async function api(method, body) {
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  if (!t) throw new Error("Session expirée, reconnectez-vous.");
  const res = await fetch("/api/admin/articles", { method, headers: { authorization: `Bearer ${t}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error === "invalid" ? (json.issues || []).join(", ") : json.error || "Erreur serveur.");
  return json;
}

const EMPTY = { edition: "blog", scope: "main", title: "", slug: "", excerpt: "", body: "", category: "", author: "", cover: "", thumb: "", status: "draft", published_at: null, seo_title: "", meta_description: "", canonical_url: "", og_image: "", sponsored: false };
const STATUS = { draft: "Brouillon", published: "Publié", scheduled: "Programmé" };
const live = (a) => a.status === "published" || (a.status === "scheduled" && a.published_at && Date.parse(a.published_at) <= Date.now());
const toLocal = (iso) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const fromLocal = (v) => (v ? new Date(v).toISOString() : null);
const slugify = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 200);

// UseWok API key: generated once (full key shown until the page is left), then only its masked hint.
async function keyApi(method) {
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  if (!t) throw new Error("Session expirée, reconnectez-vous.");
  const res = await fetch("/api/admin/api-key", { method, headers: { authorization: `Bearer ${t}` } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Erreur serveur.");
  return json;
}
function ApiKeyCard() {
  const [info, setInfo] = useState(undefined);
  const [secret, setSecret] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { keyApi("GET").then((r) => setInfo(r.key)).catch(() => setInfo(null)); }, []);
  const copy = async (v) => { await navigator.clipboard.writeText(v); setCopied(true); toast.success("Copié"); setTimeout(() => setCopied(false), 1500); };
  const gen = async () => { setBusy(true); try { const r = await keyApi("POST"); setSecret(r.key); setInfo(r.current); await copy(r.key); } catch (e) { toast.error(e.message); } setBusy(false); };
  const revoke = async () => { setBusy(true); try { await keyApi("DELETE"); setSecret(""); setInfo(null); toast.success("Clé révoquée"); } catch (e) { toast.error(e.message); } setBusy(false); };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-sm font-medium"><KeyRound className="h-4 w-4 shrink-0" />UseWok API Key</span>
        <span className="block truncate font-mono text-xs text-muted-foreground">{secret || info?.hint || (info === undefined ? "…" : "Aucune clé")}</span>
        <a href="/api/v1" target="_blank" rel="noreferrer" className="text-xs underline text-muted-foreground">AI Quickstart</a><span className="text-xs text-muted-foreground"> · </span><a href="/api/v1/openapi.json" target="_blank" rel="noreferrer" className="text-xs underline text-muted-foreground">OpenAPI</a>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        {secret && <button aria-label="Copier la clé" title="Copier" onClick={() => copy(secret)} className="grid h-9 w-9 place-items-center rounded-lg border border-border">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button>}
        <button disabled={busy} onClick={gen} className="rounded-lg border border-border px-3 py-2 text-sm">{info ? "Régénérer" : "Générer"}</button>
        {info && <button disabled={busy} onClick={revoke} className="rounded-lg border border-border px-3 py-2 text-sm text-destructive">Révoquer</button>}
      </span>
    </div>
  );
}

export default function Articles() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [fEdition, setFEdition] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [cur, setCur] = useState(null);
  const load = useCallback(() => api("GET").then((r) => { setList(r.articles); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (list || []).filter((a) =>
    (fEdition === "all" || a.edition === fEdition) && (fStatus === "all" || a.status === fStatus) &&
    (!q || (a.title + " " + a.slug + " " + a.category + " " + a.scope).toLowerCase().includes(q.toLowerCase()))), [list, q, fEdition, fStatus]);

  if (cur) return <Editor initial={cur} onClose={(saved) => { setCur(null); if (saved) load(); }} onSaved={(a) => setList((l) => { const o = (l || []).filter((x) => x.id !== a.id); return [a, ...o]; })} />;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-lg font-semibold">Articles — Blog & Advertise</h1>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground" onClick={() => setCur({ ...EMPTY })}><Plus className="h-4 w-4" />Nouvel article</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-0 flex-1"><Search className="absolute left-2.5 top-2.5 h-4 w-4 opacity-50" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un titre, un slug, une catégorie…" className="w-full rounded-lg border border-border bg-background py-2 pl-8 pr-3 text-sm" /></label>
        <select value={fEdition} onChange={(e) => setFEdition(e.target.value)} className="rounded-lg border border-border bg-background px-2 text-sm"><option value="all">Blog + Advertise</option><option value="blog">Blog</option><option value="advertise">Advertise</option></select>
        <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} className="rounded-lg border border-border bg-background px-2 text-sm"><option value="all">Tous les statuts</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <ApiKeyCard />
      {error && <div role="alert" className="rounded-lg border border-destructive p-3 text-sm">{error}</div>}
      {!list ? <p role="status" className="text-sm text-muted-foreground">Chargement des articles…</p> : (
        <div className="overflow-hidden rounded-xl border border-border bg-background">
          {shown.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">Aucun article.</p>}
          {shown.map((a) => (
            <button key={a.id} onClick={() => setCur(a)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-muted/60">
              <span className="min-w-0"><span className="block truncate text-sm font-medium">{a.title || "Sans titre"}</span><span className="block truncate text-xs text-muted-foreground">/{a.slug} · {a.edition === "advertise" ? "Advertise" : "Blog"}{a.scope !== "main" ? " · " + a.scope : ""}{a.category ? " · " + a.category : ""}</span></span>
              <span className={"shrink-0 rounded-full px-2 py-0.5 text-xs " + (live(a) ? "bg-green-500/15 text-green-700" : a.status === "scheduled" ? "bg-amber-500/15 text-amber-700" : "bg-muted text-muted-foreground")}>{a.status === "scheduled" && !live(a) ? "Programmé · " + new Date(a.published_at).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : STATUS[a.status]}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function Field({ label, children, hint }) {
  return <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">{label}{children}{hint && <span className="font-normal">{hint}</span>}</label>;
}
const inp = "rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal text-foreground";

function Editor({ initial, onClose, onSaved }) {
  const [a, setA] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [tab, setTab] = useState("edit");
  const [linkOpen, setLinkOpen] = useState(false);
  const [imgOpen, setImgOpen] = useState(false);
  const aRef = useRef(a); aRef.current = a;
  const slugTouched = useRef(!!initial.id);
  const set = (patch) => { setA((x) => ({ ...x, ...patch })); setDirty(true); };

  const dropFiles = (view, files, pos) => {
    const imgs = [...(files || [])].filter((f) => /^image\//.test(f.type));
    if (!imgs.length) return false;
    imgs.forEach(async (f) => {
      const t = toast.loading("Envoi de l’image…");
      try {
        const src = await uploadMediaFile(f);
        const node = view.state.schema.nodes.image.create({ src, alt: f.name.replace(/\.[^.]+$/, "") });
        view.dispatch(view.state.tr.insert(pos ?? view.state.selection.from, node));
        toast.success("Image ajoutée", { id: t });
      } catch (e) { toast.error(e.message, { id: t }); }
    });
    return true;
  };

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4, 5, 6] }, link: false }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: null, target: null } }),
      Image,
      TableKit.configure({ table: { resizable: false } }),
    ],
    content: initial.body || "<p></p>",
    editorProps: {
      attributes: { class: "uw-article-prose min-h-[420px] px-5 py-4 outline-none" },
      // Pasted or dropped images are stored in the Cloud, never kept as inline data.
      handlePaste: (view, ev) => dropFiles(view, ev.clipboardData?.files),
      handleDrop: (view, ev) => dropFiles(view, ev.dataTransfer?.files, view.posAtCoords({ left: ev.clientX, top: ev.clientY })?.pos),
    },
    onUpdate: ({ editor }) => set({ body: editor.getHTML() }),
  });

  const save = useCallback(async (patch = {}, quiet = false) => {
    const next = { ...aRef.current, ...patch };
    if (!next.title.trim()) { if (!quiet) toast.error("Ajoutez un titre."); return null; }
    setSaving(true);
    try {
      const { id, created_at, updated_at, sort_order, ...rest } = next;
      const r = await api("POST", { action: "save", article: { ...(id ? { id } : {}), ...rest } });
      setA(r.article); aRef.current = r.article; setDirty(false); setSavedAt(new Date()); slugTouched.current = true; onSaved(r.article);
      if (!quiet) toast.success("Enregistré");
      return r.article;
    } catch (e) { toast.error(e.message); return null; } finally { setSaving(false); }
  }, [onSaved]);

  // Autosave: drafts save on their own 2.5 s after the last change; live articles wait for an explicit save.
  useEffect(() => {
    if (!dirty || saving || live(a) || !a.title.trim()) return;
    const t = setTimeout(() => save({}, true), 2500);
    return () => clearTimeout(t);
  }, [a, dirty, saving, save]);

  const toc = useMemo(() => {
    const d = new DOMParser().parseFromString(a.body || "", "text/html");
    return [...d.querySelectorAll("h2,h3,h4,h5,h6")].map((h) => ({ level: +h.tagName[1], text: h.textContent }));
  }, [a.body]);

  const del = async () => {
    if (!a.id) return onClose(false);
    if (!confirm("Supprimer définitivement cet article ?")) return;
    try { await api("POST", { action: "delete", id: a.id }); toast.success("Article supprimé"); onClose(true); } catch (e) { toast.error(e.message); }
  };
  const isLive = live(a);
  const B = ({ on, active, title, children }) => <button type="button" title={title} aria-label={title} onMouseDown={(e) => e.preventDefault()} onClick={on} className={"grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-sm " + (active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/70")}>{children}</button>;
  const e = editor;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button className="rounded-lg border border-border px-3 py-2 text-sm" onClick={() => { if (dirty && !confirm("Des modifications ne sont pas enregistrées. Quitter ?")) return; onClose(true); }}>← Articles</button>
        <span className="mr-auto text-xs text-muted-foreground">{saving ? "Enregistrement…" : dirty ? "Modifications non enregistrées" : savedAt ? "Enregistré à " + savedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : a.id ? STATUS[a.status] : "Nouveau brouillon"}</span>
        {a.id && isLive && <a href={"/blog/" + a.slug} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm"><Eye className="h-4 w-4" />Voir en ligne</a>}
        <button className="rounded-lg border border-border px-3 py-2 text-sm" onClick={() => save()}>Enregistrer</button>
        {isLive
          ? <button className="rounded-lg border border-border px-3 py-2 text-sm" onClick={() => save({ status: "draft" })}>Dépublier</button>
          : <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground" onClick={() => save({ status: "published", published_at: a.status === "scheduled" ? null : a.published_at })}>Publier maintenant</button>}
        <button className="grid h-9 w-9 place-items-center rounded-lg border border-border text-destructive" title="Supprimer" aria-label="Supprimer" onClick={del}><Trash2 className="h-4 w-4" /></button>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3">
          <input value={a.title} onChange={(ev) => set({ title: ev.target.value, ...(slugTouched.current ? {} : { slug: slugify(ev.target.value) }) })} placeholder="Titre de l’article" className="rounded-xl border border-border bg-background px-4 py-3 text-xl font-semibold" />
          <div className="flex gap-1 rounded-lg border border-border bg-background p-1 text-sm">
            {[["edit", "Éditer"], ["preview", "Aperçu"]].map(([k, v]) => <button key={k} onClick={() => setTab(k)} className={"flex-1 rounded-md py-1.5 " + (tab === k ? "bg-muted font-medium" : "text-muted-foreground")}>{v}</button>)}
          </div>
          {tab === "edit" ? (
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              {e && <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-border bg-background p-1.5">
                <select aria-label="Style de paragraphe" className="h-8 rounded-md border border-border bg-background px-1.5 text-sm" value={[2, 3, 4, 5, 6].find((l) => e.isActive("heading", { level: l })) || 0} onChange={(ev) => { const l = +ev.target.value; l ? e.chain().focus().setHeading({ level: l }).run() : e.chain().focus().setParagraph().run(); }}>
                  <option value={0}>Paragraphe</option>{[2, 3, 4, 5, 6].map((l) => <option key={l} value={l}>Titre H{l}</option>)}
                </select>
                <B title="Gras" active={e.isActive("bold")} on={() => e.chain().focus().toggleBold().run()}><Bold className="h-4 w-4" /></B>
                <B title="Italique" active={e.isActive("italic")} on={() => e.chain().focus().toggleItalic().run()}><Italic className="h-4 w-4" /></B>
                <B title="Souligné" active={e.isActive("underline")} on={() => e.chain().focus().toggleUnderline().run()}><Underline className="h-4 w-4" /></B>
                <B title="Liste à puces" active={e.isActive("bulletList")} on={() => e.chain().focus().toggleBulletList().run()}><List className="h-4 w-4" /></B>
                <B title="Liste numérotée" active={e.isActive("orderedList")} on={() => e.chain().focus().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></B>
                <B title="Citation" active={e.isActive("blockquote")} on={() => e.chain().focus().toggleBlockquote().run()}><Quote className="h-4 w-4" /></B>
                <B title="Séparateur" on={() => e.chain().focus().setHorizontalRule().run()}><Minus className="h-4 w-4" /></B>
                <B title="Lien" active={e.isActive("link")} on={() => setLinkOpen(true)}><Link2 className="h-4 w-4" /></B>
                {e.isActive("link") && <B title="Retirer le lien" on={() => e.chain().focus().extendMarkRange("link").unsetLink().run()}><Unlink className="h-4 w-4" /></B>}
                <B title="Image" on={() => setImgOpen(true)}><ImagePlus className="h-4 w-4" /></B>
                <B title="Tableau" on={() => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 className="h-4 w-4" /></B>
                {e.isActive("table") && <>
                  <B title="Ajouter une ligne" on={() => e.chain().focus().addRowAfter().run()}>+L</B>
                  <B title="Ajouter une colonne" on={() => e.chain().focus().addColumnAfter().run()}>+C</B>
                  <B title="Supprimer la ligne" on={() => e.chain().focus().deleteRow().run()}>−L</B>
                  <B title="Supprimer la colonne" on={() => e.chain().focus().deleteColumn().run()}>−C</B>
                  <B title="Supprimer le tableau" on={() => e.chain().focus().deleteTable().run()}>×T</B>
                </>}
                <span className="ml-auto" />
                <B title="Annuler" on={() => e.chain().focus().undo().run()}><Undo2 className="h-4 w-4" /></B>
                <B title="Rétablir" on={() => e.chain().focus().redo().run()}><Redo2 className="h-4 w-4" /></B>
              </div>}
              <EditorContent editor={e} />
            </div>
          ) : (
            <article className="uw-article-prose rounded-xl border border-border bg-background px-6 py-5">
              <h1 className="mb-2 text-2xl font-semibold">{a.title}</h1>
              {a.sponsored && <p><em>Sponsored — this article is a paid partnership.</em></p>}
              <div dangerouslySetInnerHTML={{ __html: a.body }} />
            </article>
          )}
        </div>

        <aside className="flex flex-col gap-3">
          <Panel title="Publication">
            <Field label="Rubrique"><select className={inp} value={a.edition} onChange={(ev) => set({ edition: ev.target.value, sponsored: ev.target.value === "advertise" ? true : a.sponsored })}><option value="blog">Blog</option><option value="advertise">Advertise</option></select></Field>
            <Field label="Statut"><select className={inp} value={a.status} onChange={(ev) => set({ status: ev.target.value })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label={a.status === "scheduled" ? "Publier le" : "Date de publication"}><input type="datetime-local" className={inp} value={toLocal(a.published_at)} onChange={(ev) => set({ published_at: fromLocal(ev.target.value) })} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={a.sponsored} onChange={(ev) => set({ sponsored: ev.target.checked })} />Contenu sponsorisé (mention + liens sponsored)</label>
          </Panel>
          <Panel title="Article">
            <Field label="Slug" hint={"usewok.com/blog/" + (a.slug || "…")}><input className={inp} value={a.slug} onChange={(ev) => { slugTouched.current = true; set({ slug: slugify(ev.target.value) }); }} /></Field>
            <Field label="Description"><textarea rows={3} className={inp} value={a.excerpt} onChange={(ev) => set({ excerpt: ev.target.value })} /></Field>
            <Field label="Catégorie"><input className={inp} value={a.category} onChange={(ev) => set({ category: ev.target.value })} /></Field>
            <Field label="Auteur"><input className={inp} value={a.author} onChange={(ev) => set({ author: ev.target.value })} /></Field>
            <Field label="Espace (main ou marque partenaire)"><input className={inp} value={a.scope} onChange={(ev) => set({ scope: ev.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} /></Field>
            <Field label="Image de couverture"><MediaPicker value={a.cover} onChange={(v) => set({ cover: v })} /></Field>
            <Field label="Miniature de la liste (optionnel)"><MediaPicker value={a.thumb} onChange={(v) => set({ thumb: v })} /></Field>
          </Panel>
          <Panel title="SEO & partage">
            <Field label="Titre SEO" hint={(a.seo_title || a.title).length + " / 60"}><input className={inp} value={a.seo_title} onChange={(ev) => set({ seo_title: ev.target.value })} placeholder={a.title} /></Field>
            <Field label="Meta description" hint={(a.meta_description || a.excerpt).length + " / 160"}><textarea rows={3} className={inp} value={a.meta_description} onChange={(ev) => set({ meta_description: ev.target.value })} placeholder={a.excerpt} /></Field>
            <Field label="URL canonique"><input className={inp} value={a.canonical_url} onChange={(ev) => set({ canonical_url: ev.target.value })} placeholder={"https://usewok.com/blog/" + a.slug} /></Field>
            <Field label="Image de partage (par défaut : la couverture)"><MediaPicker value={a.og_image} onChange={(v) => set({ og_image: v })} /></Field>
          </Panel>
          <Panel title="Sommaire (généré depuis les titres)">
            {toc.length ? <ol className="flex flex-col gap-1 text-sm">{toc.map((t, i) => <li key={i} style={{ paddingLeft: (t.level - 2) * 12 }} className="truncate">{t.text}</li>)}</ol> : <p className="text-xs text-muted-foreground">Ajoutez des titres H2–H6 pour remplir le sommaire de gauche.</p>}
          </Panel>
        </aside>
      </div>
      {linkOpen && e && <LinkDialog editor={e} onClose={() => setLinkOpen(false)} />}
      {imgOpen && e && <ImageDialog editor={e} onClose={() => setImgOpen(false)} />}
      <style>{`.uw-article-prose h2{font-size:1.5rem;font-weight:600;margin:1.2em 0 .5em}.uw-article-prose h3{font-size:1.25rem;font-weight:600;margin:1em 0 .4em}.uw-article-prose h4,.uw-article-prose h5,.uw-article-prose h6{font-weight:600;margin:.9em 0 .4em}.uw-article-prose p{margin:.6em 0;line-height:1.65}.uw-article-prose ul{list-style:disc;padding-left:1.4em}.uw-article-prose ol{list-style:decimal;padding-left:1.4em}.uw-article-prose blockquote{border-left:3px solid hsl(var(--border));padding-left:1em;opacity:.85}.uw-article-prose a{color:hsl(var(--primary));text-decoration:underline}.uw-article-prose .tableWrapper{margin:1.25em 0 1.5em;border:.5px solid hsl(var(--border));border-radius:.75em;box-shadow:0 1px 2px rgba(0,0,0,.05),0 4px 14px -6px rgba(0,0,0,.08);overflow-x:auto}.uw-article-prose table{border-collapse:separate;border-spacing:0;width:100%;margin:0;font-size:.875em;line-height:1.4}.uw-article-prose td,.uw-article-prose th{border-right:.5px solid hsl(var(--border));border-bottom:.5px solid hsl(var(--border));padding:.75em 1em;vertical-align:top;min-width:8em;text-align:left}.uw-article-prose tr>*:last-child{border-right:0}.uw-article-prose tr:last-child>*{border-bottom:0}.uw-article-prose td p,.uw-article-prose th p{margin:0}.uw-article-prose thead th,.uw-article-prose tr:first-child th{background:hsl(var(--muted)/.6);font-weight:500;color:hsl(var(--muted-foreground))}.uw-article-prose tbody tr:not(:first-child)>*:first-child{font-weight:600}.uw-article-prose tbody tr:hover>*{background-color:hsl(var(--foreground)/.025)}.uw-article-prose figure img,.uw-article-prose img{display:block;margin:1em auto}.uw-article-prose img.ProseMirror-selectednode{outline:2px solid hsl(var(--primary));outline-offset:2px}.uw-article-prose img{max-width:100%;border-radius:10px}.uw-article-prose .selectedCell{background:hsl(var(--muted))}`}</style>
    </section>
  );
}

function Panel({ title, children }) {
  return <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3"><h2 className="text-sm font-semibold">{title}</h2>{children}</div>;
}

function LinkDialog({ editor, onClose }) {
  const attrs = editor.getAttributes("link");
  const { from, to } = editor.state.selection;
  const rel0 = new Set((attrs.rel || "").split(/\s+/));
  const [href, setHref] = useState(attrs.href || "https://");
  const [text, setText] = useState(editor.state.doc.textBetween(from, to, " "));
  const [blank, setBlank] = useState(attrs.target === "_blank");
  const [follow, setFollow] = useState(rel0.has("nofollow") ? "nofollow" : "dofollow");
  const [sponsored, setSponsored] = useState(rel0.has("sponsored"));
  const [ugc, setUgc] = useState(rel0.has("ugc"));
  const apply = () => {
    if (!/^(https?:\/\/|mailto:|\/)/.test(href)) return toast.error("Adresse invalide.");
    const rel = [follow === "nofollow" && "nofollow", sponsored && "sponsored", ugc && "ugc", blank && "noopener noreferrer"].filter(Boolean).join(" ") || null;
    const mark = { href, target: blank ? "_blank" : null, rel };
    const chain = editor.chain().focus();
    if (text && text !== editor.state.doc.textBetween(from, to, " ")) chain.insertContentAt({ from, to }, [{ type: "text", text, marks: [{ type: "link", attrs: mark }] }]).run();
    else if (from === to && text) chain.insertContent([{ type: "text", text, marks: [{ type: "link", attrs: mark }] }]).run();
    else chain.extendMarkRange("link").setLink(mark).run();
    onClose();
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Lien" className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-background p-4 shadow-xl">
        <h2 className="text-base font-semibold">Lien</h2>
        <Field label="URL"><input autoFocus className={inp} value={href} onChange={(ev) => setHref(ev.target.value)} /></Field>
        <Field label="Texte d’ancre"><input className={inp} value={text} onChange={(ev) => setText(ev.target.value)} /></Field>
        <div className="flex gap-1 rounded-lg border border-border p-1 text-sm">{["dofollow", "nofollow"].map((v) => <button key={v} type="button" onClick={() => setFollow(v)} className={"flex-1 rounded-md py-1.5 " + (follow === v ? "bg-muted font-medium" : "text-muted-foreground")}>{v}</button>)}</div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={blank} onChange={(ev) => setBlank(ev.target.checked)} />Ouvrir dans un nouvel onglet</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sponsored} onChange={(ev) => setSponsored(ev.target.checked)} />Lien sponsorisé (rel="sponsored")</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ugc} onChange={(ev) => setUgc(ev.target.checked)} />Contenu utilisateur (rel="ugc")</label>
        <div className="flex justify-end gap-2"><button className="rounded-lg border border-border px-3 py-2 text-sm" onClick={onClose}>Annuler</button><button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground" onClick={apply}>Appliquer</button></div>
      </div>
    </div>
  );
}

function ImageDialog({ editor, onClose }) {
  const [src, setSrc] = useState("");
  const [alt, setAlt] = useState("");
  const apply = () => { if (!src) return toast.error("Ajoutez une image."); editor.chain().focus().setImage({ src, alt }).run(); onClose(); };
  return (
    <div role="dialog" aria-modal="true" aria-label="Image" className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-background p-4 shadow-xl">
        <h2 className="text-base font-semibold">Image</h2>
        <MediaPicker value={src} onChange={setSrc} placeholder="https://exemple.com/image.jpg" />
        <Field label="Texte alternatif (SEO, accessibilité)"><input className={inp} value={alt} onChange={(ev) => setAlt(ev.target.value)} /></Field>
        <div className="flex justify-end gap-2"><button className="rounded-lg border border-border px-3 py-2 text-sm" onClick={onClose}>Annuler</button><button disabled={!src} className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50" onClick={apply}>Insérer</button></div>
      </div>
    </div>
  );
}
