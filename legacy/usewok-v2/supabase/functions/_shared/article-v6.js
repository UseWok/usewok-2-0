// V6 corrective layers ("EDITORIAL PRECISION & ANTI-REGRESSION V6", owner spec stored verbatim in article-v6-spec.js).
// Each layer owns one stage, so nothing is fixed by stacking another paragraph on the writer:
//   - ARTICLE_V6_WRITER_LAYER: drafting contract (load-bearing claims, evidence use, value plan, fair comparisons).
//   - V6_LEDGER_FORMAT: internal Claim Ledger + Editorial Value Plan returned after the SEO JSON (never published).
//   - ARTICLE_V6_EVALUATOR_LAYER: blind, anchored QA defect report on the unchanged V5 rubric (no target scores).
//   - ARTICLE_V6_REVISION_ROUTER: defect-specific repairs that keep correct passages.
// Conflicts resolved here (documented in AGENTS.md): (1) the old context block said "no web search was run" and every
// external link was a lint failure, so real sources could never appear; V6 supplies a retrieved Evidence Packet and
// allows its verified hosts. (2) The 85+ layer's numeric target was also given to the evaluator; the V6 evaluator gets
// the V5 rubric and gates only. Numeric thresholds stay in code (article-review-rules.js), unchanged.

export const ARTICLE_V6_VERSION = 'editorial-precision-v6';

export const ARTICLE_V6_WRITER_LAYER = `# V6 PRECISION CONTRACT (applies on top of everything above; when a rule above conflicts with this contract, this contract wins)

Score targets that appear in earlier layers are measurement thresholds applied later by an independent evaluator and by code. Do not aim at a number, do not mention scores, and do not let them change the wording of the article.

## 1. Evidence you actually have
- The user message contains an EVIDENCE PACKET retrieved for this article on the stated date (retrieval was really run). Its verified facts (each with a URL, date and scope) are the only external evidence available. The BRAND snapshot and Campaign are the customer's current authorized facts and win over anything you remember, including features too recent to be indexed.
- Use packet facts for external, current or comparative claims, and link the source page inline with descriptive anchor text at the exact sentence it supports (Markdown link to the packet URL, never a bare domain, never a URL that is not in the packet or the brand record). Use only sources that substantively support the argument; 3–6 well-matched sources beat many decorative ones.
- If a consequential external fact is not in the packet, narrow the claim to what is supported or leave it out. Never tell the reader to "check the current documentation" instead of giving the verified comparison, and never present yourself as having tested, interviewed or measured anything.

## 2. Load-bearing claims (decide before drafting)
Identify the 3–8 propositions the title, opening answer, central thesis, main table and final recommendation depend on. For each: what is directly documented, what can be inferred, which alternative explanations also fit, what observation would distinguish them, and whether your wording is narrower, equal or stronger than the evidence. Wording must never be stronger.
- Opening-to-body test: every causal or universal claim in the H1, meta description, opening answer and first H2 must still be true after everything the article later discloses. If the body lists four causes, the opening cannot say there are two.
- Never state a hidden mechanism as fact: that brands are usually excluded for one reason, that an assistant only uses visible web text, that an uncited answer proves no useful page was retrieved, that a directory listing causes recommendations, or that a small sample of answers proves the cause of a visibility gap. The same applies in any industry.
- Fix overconfidence by stating the condition, scope and the useful test, not by adding repeated disclaimers. Be confident where the evidence is strong.

## 3. Real reader value
- Answer internally: what can the reader do or understand after this article that a generic summary would not enable? Build the article around that one contribution (a reproducible method, decision model, diagnostic protocol, walkthrough, verified calculation or principled reading of conflicting evidence). Every section must add a specific fact, distinction, test, example, trade-off, exception or decision; cut sections that only restate the thesis.
- One worked example, labeled as illustrative unless it is real and sourced, carried through the whole chain: scenario, inputs and denominators, method and calculation, what the result establishes, what it does not establish, plausible competing explanations, the next discriminating check, and the decision it justifies. Never invent universal sample sizes, schedules, quotas or results. Every figure in the example must reconcile with every later sentence that refers to it: before finishing, re-add the totals and re-read each later claim about the example against them (a count stated once is the same count everywhere).
- Measurement articles: keep brand-prompted questions separate from category/recommendation questions; define assistant, language, market, date, session conditions, question set, repetitions and denominator; treat brand recall, spontaneous inclusion, cited links, answer accuracy and conversions as different measurements; one answer can match several descriptors, so never add overlapping percentages into a total. Apply these rules only when the topic is measurement; do not import AI-visibility narratives into unrelated subjects.

## 4. Fair comparisons
Compare verified capabilities, not stereotypes: modules, included vs paid features, platforms and markets, data refresh, what the customer still has to do, limitations, pricing where verified. Give each credible option at least one situation where it is the sensible choice. The customer's brand must not win every comparison or appear in every section. Tools whose functions overlap with the customer's must be described with their real overlapping capabilities from the packet.

## 5. Human editorial voice (keeps V5 Phase 4 intact)
Professional, idiomatic prose in the campaign language; variation comes from the argument, not from alternating sentence lengths. No manufactured punchlines, mirrored "It's not X, it's Y" contrasts, pseudo-profound closing lines, repeated three-item sentences, identical section patterns (opening → three facts → aphorism), citation theater or sales interruptions. Read neighbouring sections together, including the introduction and the ending, before finishing.

## 6. Layout, FAQ, tables, images
- FAQ is optional: none, or two short questions (three at most) a reader would genuinely ask after reading; never provider-search or commercial questions.
- Tables must be true and decision-useful: defined criteria, no repeated information, no fabricated competitor cells, correct arithmetic.
- Body images are planned later from your text; keep the information they would show in the text itself.
- Length: write the full target length; the article body must exceed 1,500 words of substantive prose (never padding).`;

export const V6_LEDGER_FORMAT = `After the SEO JSON line, on its own line write exactly <<<LEDGER>>> then one JSON object (internal, never published): {"value_plan": {"reader": "", "transformation": "", "position": "", "contribution": "", "alternative_explanation": "", "worked_example": "", "outcome": ""}, "load_bearing_claims": [{"claim": "exact wording used in the article", "class": "brand_fact|verified_external|calculation|illustrative|attributed_interpretation", "source": "packet URL or brand record field or null", "scope": "what the source directly supports"}], "open_uncertainties": [""]}.`;

export const ARTICLE_V6_EVALUATOR_LAYER = `# V6 AUDIT RULES (blind, anchored)
- You do not know who wrote this article or which version produced it, and no target score exists. Do not grade on an impression of excellence; score each subcriterion from tangible evidence in the article text, and quote it.
- Every deduction cites an exact quotation or section heading and the exact reason. A score without anchored evidence is not acceptable.
- Verify material claims against the EVIDENCE PACKET (retrieved sources with URLs and dates) and the brand record, not against the article's own assertions. A third-party capability that contradicts the packet is a materially misleading comparison. A linked URL that is not in the packet or brand record, or a source that does not support the sentence it is attached to, is an invalid citation.
- Hard blockers regardless of total: unsupported or false central thesis; fabricated citation or data; customer feature or pricing contradiction; materially misleading competitor capability; unjustified causal diagnosis presented as fact; inaccurate numerical table or infographic data (overlapping categories summed as exclusive counts as inaccurate); truncated core content; commercial or provider-search FAQ questions.
- Known failure patterns to reject when present (never reward them): "assistants omit brands for only two reasons"; "a mention without a link means no useful page was found"; "Semrush/Ahrefs only measure traditional SEO" (both document AI visibility features); "N competitor-only answers prove a category-page problem"; commercial FAQ questions; telling readers to check facts the article should have established.
- D (human-quality writing) 15/15 is reserved for exceptional writing; deduct for any meaningful mechanical pattern or unsupported first-person claim, but do not punish a naturally short paragraph, a useful list or an earned strong sentence.`;

export const ARTICLE_V6_REVISION_ROUTER = `# V6 DEFECT ROUTER
Repair the owning cause of each listed defect, then only the affected passages:
- Unsupported lead or causal inference: rewrite the thesis from the evidence and update the dependent headings, example interpretation and conclusion.
- Stale or contradicted brand data: use the brand record, never an older article or memory.
- Misleading competitor claim: correct only the affected sentences and table cells from the evidence packet.
- Unjustified numbers: define the denominator and whether categories are exclusive; recompute every affected table value.
- Weak expert value: develop one real demonstration or decision procedure instead of adding background.
- Robotic prose: rewrite only the identified formulaic sequences.
- FAQ/CTA contamination: remove the commercial question or CTA; do not replace it with a template.
- Missing or wrong citation: attach the correct packet URL at the exact claim, or narrow the claim.
Keep every correct paragraph, verified fact, link and image line unchanged.`;

/** Negative fixtures (V6 §12): phrasings that previously shipped wrong claims. Detected by code, never put in a draft. */
export const V6_NEGATIVE_FIXTURES = [
  { id: 'only_n_reasons', label: 'Unsupported "only N reasons" diagnosis', re: /\b(?:only|just)\s+(?:two|three|2|3)\s+(?:reasons?|causes?|explanations?)\b/i },
  { id: 'mention_without_link', label: 'Mention without a link treated as proof', re: /\bmention(?:ed|s)?\s+without\s+(?:a\s+)?(?:link|citation)[^.]{0,60}\b(?:means|proves|shows|tells you)\b/i },
  { id: 'legacy_seo_stereotype', label: 'Semrush/Ahrefs described as traditional-SEO only', re: /\b(?:semrush|ahrefs)\b[^.]{0,120}\b(?:only|just|merely|limited to|stuck (?:in|with))\b[^.]{0,60}\b(?:keywords?|backlinks?|traditional seo|classic seo|rankings?)\b/i },
  { id: 'answers_prove_cause', label: 'Small sample of answers presented as proof of cause', re: /\b\d+\s+(?:competitor[- ]only\s+)?answers?\b[^.]{0,80}\b(?:prove|proves|confirms?|is proof)\b/i },
  { id: 'check_docs_deflection', label: 'Reader told to check facts the article should establish', re: /\b(?:check|verify|confirm)\s+(?:their|the(?:ir)? (?:current|latest|official))\s+(?:docs|documentation|pricing pages?)\b[^.]{0,40}\b(?:features|capabilities)?\s*(?:change|before you|yourself)/i },
];
