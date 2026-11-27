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
  // Low sentiment is not proof of an inaccurate factual claim. Official fact checks are not collected yet.
  const missing = rows.find((r) => r.mentions_brand === false && r.competitor_domain && r.competitor_domain !== brandDomain && promptOf(r));
  const competitor = rows.find((r) => r.competitor_domain && r.competitor_domain !== brandDomain && (r.mentions_brand === false || (r.position ?? 1) > 1));
  const reservation = rows.find((r) => typeof r.sentiment === 'number' && r.sentiment < 60 && r.mentions_brand === true && evidence(r));
  const destinations = new Map<string, { count: number; row: Row }>();
  let total = 0;
  for (const row of rows) if (Array.isArray(row.citations)) {
    const urls = new Set<string>();
    for (const c of row.citations) {
      if (!c || c.verified !== true || typeof c.url !== 'string') continue;
      try { const url = new URL(c.url); if (url.hostname.replace(/^www\./, '') !== brandDomain || !['https:', 'http:'].includes(url.protocol)) continue;
        if (urls.has(url.href)) continue; urls.add(url.href); total++;
        const prior = destinations.get(url.href); destinations.set(url.href, { count: (prior?.count ?? 0) + 1, row });
      } catch { continue; }
    }
  }
  const destination = [...destinations].sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))[0];
  const linked = destination?.[1].row;


  return [
    unavailable('wrong'),
    unavailable('differentiator'),
    missing ? { kind: 'missing', title: TITLES.missing, body: promptOf(missing), available: true, observationId: missing.id } : unavailable('missing'),
    competitor ? { kind: 'competitor', title: 'Competitor recommendation gap', body: `${brandName(competitor.competitor_domain ?? '')} appeared for “${promptOf(competitor)}”. ${competitor.mentions_brand === false ? 'Your brand was not mentioned.' : `Your brand ranked #${competitor.position}.`}`, available: true, observationId: competitor.id, domain: competitor.competitor_domain ?? '' } : unavailable('competitor'),
    unavailable('customer'),
    reservation ? { kind: 'reservation', title: TITLES.reservation, body: evidence(reservation), available: true, observationId: reservation.id } : unavailable('reservation'),
    linked && destination ? { kind: 'links', title: TITLES.links, body: `${new URL(destination[0]).pathname} · ${destination[1].count} citations · ${Math.round(destination[1].count / total * 100)}% of observed brand citations.`, available: true, observationId: linked.id, sourceUrl: destination[0] } : unavailable('links'),
  ];
}
