export type HomeInsight = {
  kind: string;
  title: string;
  body: string;
  available: boolean;
  observationId?: string;
  domain?: string;
  sourceUrl?: string;
};

type Row = {
  id: string;
  prompt: string;
  status: string;
  mentions_brand: boolean | null;
  position: number | null;
  competitor_domain: string | null;
  sentiment: number | null;
  sentiment_evidence: string | null;
  citations: unknown;
  response_text: string | null;
};

const TITLES = {
  wrong: 'What AI gets wrong',
  differentiator: 'Your hidden differentiator',
  missing: "The question you're missing",
  competitor: "Your competitor's advantage",
  customer: 'Your ideal customer, according to AI',
  reservation: 'What holds back recommendations',
  links: 'Where AI links to your brand',
} as const;

function promptOf(row: Row): string {
  return String(row.prompt ?? '').split('\n')[0]?.trim() ?? '';
}

function evidence(row: Row): string {
  const value = String(row.sentiment_evidence ?? '').replace(/\s+/g, ' ').trim();
  if (!value || !row.response_text || !row.response_text.includes(value)) return '';
  return value.slice(0, 220);
}

function brandName(domain: string): string {
  const base = domain.split('.')[0] ?? domain;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function unavailable(kind: keyof typeof TITLES): HomeInsight {
  return { kind, title: TITLES[kind], body: 'No verified data yet.', available: false };
}

/** Derives card copy only from persisted observations. No inference and no invented missing fields. */
export function buildHomeInsights(input: Row[], brandDomain: string): HomeInsight[] {
  const rows = input.filter((r) => r.status === 'ok').slice().reverse();
  const wrong = rows.find((r) => typeof r.sentiment === 'number' && r.sentiment < 40 && evidence(r));
  const positive = rows.filter((r) => typeof r.sentiment === 'number' && (r.sentiment ?? 0) >= 60 && evidence(r));
  const differentiator = positive[0];
  const missing = rows.find((r) => r.mentions_brand === false && promptOf(r));
  const competitor = rows.find((r) => r.competitor_domain && r.competitor_domain !== brandDomain && (r.mentions_brand === false || (r.position ?? 1) > 1));
  const reservation = rows.find((r) => typeof r.sentiment === 'number' && r.sentiment < 60 && evidence(r) && r.id !== differentiator?.id);
  const linked = rows.find((r) => Array.isArray(r.citations) && r.citations.some((c: any) => c?.verified === true && c?.brand === true));

  return [
    wrong ? { kind: 'wrong', title: TITLES.wrong, body: evidence(wrong), available: true, observationId: wrong.id } : unavailable('wrong'),
    differentiator ? { kind: 'differentiator', title: TITLES.differentiator, body: evidence(differentiator), available: true, observationId: differentiator.id } : unavailable('differentiator'),
    missing ? { kind: 'missing', title: TITLES.missing, body: promptOf(missing), available: true, observationId: missing.id } : unavailable('missing'),
    competitor ? { kind: 'competitor', title: TITLES.competitor, body: `${brandName(competitor.competitor_domain!)} appeared for “${promptOf(competitor)}”. ${competitor.mentions_brand === false ? 'Your brand was not mentioned.' : `Your brand ranked #${competitor.position}.`}`, available: true, observationId: competitor.id, domain: competitor.competitor_domain! } : unavailable('competitor'),
    unavailable('customer'),
    reservation ? { kind: 'reservation', title: TITLES.reservation, body: evidence(reservation), available: true, observationId: reservation.id } : unavailable('reservation'),
    linked ? { kind: 'links', title: TITLES.links, body: `Your verified domain was cited for “${promptOf(linked)}”.`, available: true, observationId: linked.id, sourceUrl: ((linked.citations as any[]).find((c) => c?.verified === true && c?.brand === true)?.url ?? '') } : unavailable('links'),
  ];
}
