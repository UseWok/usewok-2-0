// One-time packs sold under the workspace pricing. Prices here are the only source: the server charges these amounts.
export const ONE_TIME_PACKS = [
  { code: 'scan_once', name: 'AI Visibility Scan', cents: 1900, line: 'One complete scan on ChatGPT, Gemini and Claude: 20 questions × 3 AIs.', points: ['60 real answers checked', 'Report by email and in your workspace'] },
  { code: 'usewok_article', name: 'UseWok Article', cents: 3900, line: 'A complete article dedicated to your product on the UseWok blog.', points: ['Premium visual', '3K+ monthly visitors', 'Live within the hour'] },
  { code: 'founder_boost', name: 'Founder Spotlight Boost', cents: 6900, line: 'A dedicated post on the UseWok founder’s X account, plus a dedicated UseWok blog article.', points: ['Founder Spotlight on X', 'Dedicated UseWok article', 'Premium visual'] },
];
export const ONE_TIME_BY_CODE = Object.fromEntries(ONE_TIME_PACKS.map((p) => [p.code, p]));
export const needsBrief = (code) => code === 'usewok_article' || code === 'founder_boost';
