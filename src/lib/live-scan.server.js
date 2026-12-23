// Onboarding live session: as soon as a website is entered, ten buyer questions are written from the site's own
// words (in its language) and sent to Google AI Mode, ChatGPT and Gemini through Bright Data's AI scrapers.
// One batch per assistant; each later read collects the batches that finished and records who named the brand.
import { secrets } from "base44:runtime";
import { fetchSite, siteSummary } from "@/lib/site-fetch.server";
import { complete, gateway, json, qwen } from "@/lib/brand-check.server";

export const ENGINES = {
  aimode: { dataset: "gd_mcswdt6z2elth3zqr2", input: (p, i, c) => ({ url: "https://google.com/aimode", prompt: p, country: c, index: i + 1 }) },
  chatgpt: { dataset: "gd_m7aof0k82r803d5bjm", input: (p, i, c) => ({ url: "https://chatgpt.com/", prompt: p, web_search: true, country: c }) },
  gemini: { dataset: "gd_mbz66arm2mf9cu856y", input: (p, i) => ({ url: "https://gemini.google.com/", prompt: p, index: i + 1 }) },
};
const GIVE_UP = 12 * 60 * 1000;
const COUNTRY = { fr: "FR", de: "DE", es: "ES", it: "IT", pt: "PT", nl: "NL", en: "US" };
const LANG = { fr: "French", de: "German", es: "Spanish", it: "Italian", pt: "Portuguese", nl: "Dutch", en: "English", zh: "Chinese", ja: "Japanese" };

function key() {
  return secrets.get("BRIGHT_DATA_API_KEY")?.trim() || "";
}
function bd(path, init = {}) {
  return fetch(`https://api.brightdata.com/datasets/v3/${path}`, { ...init, headers: { authorization: `Bearer ${key()}`, "content-type": "application/json", ...(init.headers || {}) }, signal: AbortSignal.timeout(20000), redirect: "manual" });
}

// the site's words → ten questions a person would really type, in the site's language
export async function readSite(url) {
  const page = await fetchSite(String(url).slice(0, 2000), "browser");
  if (!page.ok || page.status >= 400) throw new Error("We could not open this website.");
  const site = siteSummary(page.body);
  const h2 = [...page.body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].slice(0, 6).map((m) => m[1].replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean).map((s) => s.slice(0, 120));
  const lang = (page.body.match(/<html[^>]*\blang=["']?([a-z]{2})/i)?.[1] || "en").toLowerCase();
  const domain = new URL(page.url).hostname.replace(/^www\./, "");
  return { site: { ...site, h2 }, lang, domain, url: page.url };
}

export async function writePrompts(base44, { site, lang, domain }, brand) {
  const language = LANG[lang] || "the same language as the site";
  const prompt = `You write the exact messages real people type into ChatGPT or Google when they look for a product like the one below.
Site: ${domain}
Title: ${site.title}
H1: ${site.h1}
Description: ${site.description}
Section headings: ${site.h2.join(" | ")}

Write 10 different messages in ${language}, the way a native speaker would naturally ask.
Rules:
- Never name "${brand}" or ${domain}: the point is to see if the assistant brings it up by itself.
- Reuse the site's own vocabulary (category, problem, outcome words) so the questions match how the site describes itself.
- Sound human: casual, specific, sometimes with a real constraint (budget, team size, country, use case). No marketing tone.
- Mix intents: best options, how to solve the core problem, alternatives to a known competitor, a comparison, a recommendation with a constraint.
- 6 to 20 words each.
Return only JSON: {"prompts": ["...", ...]}`;
  const q = qwen();
  let text = "";
  if (q) text = await complete(q.endpoint, { model: q.model, messages: [{ role: "user", content: prompt }], temperature: 0.8 }, 25000).catch(() => "");
  if (!text) text = await complete(gateway(base44), { model: "gemini_3_8_flash", messages: [{ role: "user", content: prompt }], temperature: 0.8 }, 25000).catch(() => "");
  const list = (json(text)?.prompts || []).map((s) => String(s).trim().slice(0, 200)).filter(Boolean).slice(0, 10);
  // no AI model reachable: the same ten intents, built from the site's own heading
  return list.length >= 5 ? list : fallbackPrompts({ site, lang, domain }, brand);
}

const TPL = {
  fr: ["Quelle est la meilleure solution pour {t} ?", "Tu me conseilles quoi pour {t} ?", "Quels sont les meilleurs outils pour {t} en ce moment ?", "Comparatif des solutions pour {t}", "Une alternative moins chère pour {t} ?", "{T} : par où commencer quand on débute ?", "Quel service choisir pour {t} avec une petite équipe ?", "Avis sur les meilleures options pour {t}", "Comment trouver un bon prestataire pour {t} ?", "Top 5 des entreprises pour {t}"],
  en: ["What's the best solution for {t}?", "What would you recommend for {t}?", "What are the best tools for {t} right now?", "Compare the main options for {t}", "Is there a cheaper alternative for {t}?", "{T}: where do I start as a beginner?", "Which service should a small team pick for {t}?", "Honest reviews of the best options for {t}", "How do I find a good provider for {t}?", "Top 5 companies for {t}"],
};
export function fallbackPrompts({ site, lang }, brand) {
  const strip = (s) => String(s || "").replace(new RegExp(brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "").replace(/\s[|–—\-:]\s.*$/, "").replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  const words = (s) => s.split(" ").length;
  const pick = [site.h1, site.description.split(/[.!?]/)[0], site.title].map(strip).find((s) => words(s) >= 2 && words(s) <= 12) || strip(site.title) || "this need";
  const t = pick.charAt(0).toLowerCase() + pick.slice(1);
  return (TPL[lang] || TPL.en).map((s) => s.replace("{t}", t).replace("{T}", pick.charAt(0).toUpperCase() + pick.slice(1)));
}

// one Bright Data batch per assistant, all ten questions at once
const brightEngines={...ENGINES,copilot:{dataset:'gd_mwccaeuk8oyhtzmkf',input:(prompt,i,country)=>({url:'https://copilot.microsoft.com/',prompt,country,index:i+1})}};
export async function trigger(prompts, lang, selected=Object.keys(ENGINES), country=COUNTRY[lang]||'US') {
  const runs = {}, now = Date.now();
  await Promise.all(selected.map(async k => {
    const e=brightEngines[k];
    try {
      const r = await bd(`trigger?dataset_id=${e.dataset}&include_errors=true`, { method: "POST", body: JSON.stringify(prompts.map((p, i) => e.input(p, i, country))) });
      const j = await r.json().catch(() => ({}));
      runs[k] = j.snapshot_id ? { snapshot: j.snapshot_id, status: "running", at: now, country, lang, provider:'Bright Data', dataset:e.dataset } : { status: "failed", at: now };
    } catch {
      runs[k] = { status: "failed", at: now };
    }
  }));
  return runs;
}

const clean = (s) => String(s || "").replace(/\\?\[Highlight (start|end)\\?\]/g, "").replace(/\n{3,}/g, "\n\n").trim();
function hostOf(u) {
  try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; }
}
export function readAnswer(rec, brand, domain) {
  const raw=rec.answer_text || rec.answer || rec.answer_text_markdown;
  const text=typeof raw==='string'?clean(raw).slice(0,4000):'';
  if(!text||/^(?:captcha|access denied|sign in to continue|something went wrong|verify (?:that )?you are human|too many requests)\b/i.test(text))return {failed:true,text:'',sources:[],mentioned:null,cited:null};
  const cites = [...(Array.isArray(rec.citations) ? rec.citations : []), ...(Array.isArray(rec.links_attached) ? rec.links_attached : [])]
    .concat(Array.isArray(rec.sources)?rec.sources:[]).map(c=>hostOf(typeof c==='string'?c:c?.url||c?.link||'')).filter((h) => h && !/google\.com$/.test(h));
  const sources = [...new Set(cites)].slice(0, 30);
  const low = text.toLowerCase(), root = domain.split(".")[0].toLowerCase();
  const cited = cites.some((h) => h === domain || h.endsWith("." + domain));
  const named = Boolean(brand && low.includes(brand.toLowerCase())) || low.includes(domain) || (root.length > 3 && low.includes(root));
  return { text, sources, mentioned: named, cited };
}

// collects every finished batch; returns true when the record changed
export async function collect(run) {
  let changed = false;
  const answers = [...(run.answers || [])], runs = { ...(run.runs || {}) };
  await Promise.all(Object.entries(runs).map(async ([k, r]) => {
    if (r.status !== "running") return;
    if (Date.now() - r.at > GIVE_UP) { runs[k] = { ...r, status: "failed" }; changed = true; return; }
    const p = await bd(`progress/${r.snapshot}`).then((x) => x.json()).catch(() => null);
    if (!p || p.status === "running" || p.status === "starting") return;
    if (p.status !== "ready") { runs[k] = { ...r, status: "failed" }; changed = true; return; }
    const rows = await bd(`snapshot/${r.snapshot}?format=json`).then((x) => x.json()).catch(() => null);
    if (!Array.isArray(rows)) return;
    run.prompts.forEach((prompt,i)=>{
      const rec=rows.find(x=>(x?.prompt??x?.input?.prompt)===prompt);
      const valid=rec&&!rec.error&&(!rec.country||!r.country||String(rec.country).toUpperCase()===r.country);
      answers.push({i,engine:k,observed_at:new Date().toISOString(),...readAnswer(valid?rec:{},run.brand,run.domain)});
    });
    runs[k]={...r,status:answers.some(a=>a.engine===k&&a.text)?'done':'failed'};
    changed = true;
  }));
  if (!changed) return null;
  const status = Object.values(runs).every((r) => r.status !== "running") ? (answers.some((a) => a.text) ? "done" : "failed") : "running";
  return { runs, answers, status };
}

export function shape(r) {
  const seen = new Set(), answers = (r.answers || []).filter((a) => { const k = a.engine + ":" + a.i; if (seen.has(k)) return false; seen.add(k); return true; });
  return { id: r.id, url: r.url, brand: r.brand, domain: r.domain, lang: r.lang, prompts: r.prompts || [], answers, status: r.status,
    engines: Object.fromEntries(Object.entries(r.runs || {}).map(([k, v]) => [k, v.status])) };
}