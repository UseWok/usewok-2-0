// V6 §3B/§5 Article Evidence Packet: the research stage that was previously only an instruction in the prompt.
// One web-grounded retrieval call (ChatGPT with live web search through Lovable AI, as the visibility scan's ChatGPT web
// answers; owner choice Nov 13: no Perplexity anywhere)
// returns narrow, dated facts with source URLs; every URL is then fetched through the DNS-pinned public fetcher and only
// reachable pages whose text mentions the fact's key terms are kept. The packet is versioned by content hash and stored
// with the article, so the writer, the evaluator and later audits all read the same evidence.
import { generateResponse } from 'npm:@lovable.dev/ai-gateway';
import { fetchPublic, textOf } from './public-fetch.ts';

export const RESEARCH_MODEL = 'openai/gpt-5.4-mini';
export const RESEARCH_ENGINE = 'openai/gpt-5.4-mini+web_search';
export type EvidenceFact = { claim: string; url: string; title?: string; date?: string; scope: string; kind: 'topic' | 'competitor' | 'research'; subject?: string; verified: boolean; check?: string };
export type EvidencePacket = { version: string; retrieved_at: string; engine: string; question: string; intent: string; facts: EvidenceFact[]; uncertainties: string[]; dropped: number; error?: string };

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const STOP = new Set(['about', 'their', 'there', 'which', 'these', 'those', 'other', 'with', 'from', 'that', 'this', 'into', 'your', 'have', 'offers', 'offer', 'feature', 'features', 'using', 'including', 'available']);
const keyTerms = (s: string) => [...new Set((s.toLowerCase().match(/[a-z0-9][a-z0-9+.-]{4,}/g) || []).filter(w => !STOP.has(w)))].slice(0, 8);
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');

export function researchMessages(o: { question: string; keyword: string; brand: string; website: string; competitors: string[]; language: string; today: string }) {
  return [
    { role: 'system', content: `You are a research assistant preparing an evidence packet for a specialist article. Retrieve current pages and report only what those pages actually say. Prefer official product documentation, help centers, pricing pages, standards, primary studies and authoritative technical material; then credible independent analysis. For software, cite the specific module or plan page, not a homepage. Never invent a URL, date, study, number or feature; omit anything you could not retrieve. Do not research ${JSON.stringify(o.brand)} itself: its own product facts come from the customer's record. Return only JSON: {"intent": "explanation|comparison|investigation|implementation|diagnosis", "facts": [{"claim": "one narrow factual statement", "url": "exact page URL", "title": "page title", "date": "publication or update date if shown", "scope": "what exactly the page supports and its limits", "kind": "topic|competitor|research", "subject": "product or organisation the fact is about"}], "uncertainties": ["important open question the sources do not settle"]}. Budget: 5 to 8 "topic" or "research" facts that directly answer the article question (for AI assistants or search engines, their own official documentation; for studies, the original publication), plus at most 6 "competitor" facts, and competitor facts only when the question compares tools or asks which tools help.` },
    { role: 'user', content: `Article question: ${JSON.stringify(o.question)}\nPrimary keyword: ${JSON.stringify(o.keyword)}\nAudience language: ${o.language || 'English'}\nDate: ${o.today}\nCompetitors or alternatives the article may compare (only if the question compares tools: their current relevant capabilities and plans): ${o.competitors.length ? o.competitors.join(', ') : '(none named)'}\nFor research claims include the sample, date and denominator when the source gives them.` },
  ];
}

/** Keeps a fact only when its page answers publicly and mentions at least two of the fact's key terms (or its subject). */
async function verify(f: EvidenceFact): Promise<EvidenceFact> {
  try {
    const u = new URL(f.url);
    if (u.protocol !== 'https:') return { ...f, verified: false, check: 'not https' };
    const r = await fetchPublic(f.url, { timeoutMs: 8000, maxBytes: 900_000, accept: 'text/html,application/xhtml+xml' });
    if (!r.ok) return { ...f, verified: false, check: `status ${r.status || 'unreachable'}` };
    const text = textOf(r).toLowerCase().replace(/<[^>]+>/g, ' ');
    const terms = keyTerms(`${f.subject || ''} ${f.claim}`);
    const hits = terms.filter(t => text.includes(t)).length;
    const subjectHit = f.subject ? text.includes(f.subject.toLowerCase().split(/\s+/)[0]) : false;
    return hits >= 2 || (subjectHit && hits >= 1) ? { ...f, verified: true, check: `${hits}/${terms.length} key terms on page` } : { ...f, verified: false, check: `page does not mention the claim (${hits}/${terms.length})` };
  } catch { return { ...f, verified: false, check: 'invalid url' }; }
}

export async function buildEvidencePacket(o: { question: string; keyword: string; brand: string; website: string; competitors: string[]; language?: string; today?: string }): Promise<EvidencePacket> {
  const today = o.today || new Date().toISOString().slice(0, 10);
  const base = { retrieved_at: new Date().toISOString(), engine: RESEARCH_ENGINE, question: o.question, intent: '', facts: [] as EvidenceFact[], uncertainties: [] as string[], dropped: 0 };
  try {
    const [sys, usr] = researchMessages({ ...o, language: o.language || 'English', today });
    const r: any = await Promise.race([
      generateResponse({ model: RESEARCH_MODEL, instructions: sys.content, input: usr.content, tools: [{ type: 'web_search' }], max_output_tokens: 4000 } as any),
      new Promise((_, no) => setTimeout(() => no(new Error('research timeout')), 120000)),
    ]);
    const text = String(r?.output_text || (r?.output || []).filter((x: any) => x?.type === 'message').flatMap((x: any) => x.content || []).map((c: any) => c?.text || '').join(''));
    const raw = JSON.parse((text.match(/\{[\s\S]*\}/) || ['{}'])[0]);
    const facts: EvidenceFact[] = (Array.isArray(raw.facts) ? raw.facts : []).slice(0, 14).map((f: any) => ({ claim: clip(f.claim, 400), url: clip(f.url, 600), title: clip(f.title, 200), date: clip(f.date, 60), scope: clip(f.scope, 300), kind: ['topic', 'competitor', 'research'].includes(f.kind) ? f.kind : 'topic', subject: clip(f.subject, 80), verified: false })).filter((f: EvidenceFact) => f.claim && /^https:\/\//.test(f.url));
    const checked = await Promise.all(facts.map(verify));
    const kept = checked.filter(f => f.verified);
    const packet = { ...base, intent: clip(raw.intent, 40), facts: kept, uncertainties: (Array.isArray(raw.uncertainties) ? raw.uncertainties : []).map((u: unknown) => clip(u, 300)).filter(Boolean).slice(0, 6), dropped: checked.length - kept.length };
    return { ...packet, version: await hash(JSON.stringify(packet.facts)) };
  } catch (e) {
    return { ...base, version: 'none', error: e instanceof Error ? e.message.slice(0, 200) : 'research failed' };
  }
}

/** Hosts the article may link to because the packet verified them (added to the approved-link lint). */
export const evidenceHosts = (p: EvidencePacket | null | undefined) => [...new Set((p?.facts || []).map(f => { try { return new URL(f.url).hostname.replace(/^www\./, ''); } catch { return ''; } }).filter(Boolean))];
/** Compact packet for prompts (writer and evaluator see the same text). */
export const packetForPrompt = (p: EvidencePacket | null | undefined) => p ? { version: p.version, retrieved_at: p.retrieved_at, intent: p.intent, facts: p.facts.map(({ claim, url, title, date, scope, kind, subject }) => ({ claim, url, title, date, scope, kind, subject })), open_uncertainties: p.uncertainties } : null;
