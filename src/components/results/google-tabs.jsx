import { Monitor, Smartphone, Tablet } from "lucide-react";
import { platformLogo } from "@/components/results/content-platforms";

// The four Google cards' tabs, from Search Console (or the sample). Rows: { key, label, icon, clicks, impressions }.
const logo = (domain) => `/api/logo?domain=${domain}`;
const url = (u) => { try { return new URL(u); } catch { return null; } };
const pathOf = (u) => { const x = url(u); return x ? (x.pathname.replace(/\/+$/, "") || "/") + x.search : u || "/"; };
const hostOf = (u) => url(u)?.hostname.replace(/^www\./, "") || "";
function group(rows, key, extra) {
  const m = new Map();
  for (const r of rows) {
    const k = key(r); if (!k) continue;
    const x = m.get(k) || { key: k, label: k, clicks: 0, impressions: 0, ...extra?.(r, k) };
    x.clicks += r.clicks || 0; x.impressions += r.impressions || 0; m.set(k, x);
  }
  return [...m.values()];
}
const QUESTION = /^(how|what|why|which|who|when|where|is|are|can|does|do|should)\b|\?$/i;
const SURF = { web: ["Google Search", "google.com"], image: ["Google Images", "images.google.com"], video: ["Google Videos", "video.google.com"], news: ["Google News", "news.google.com"], discover: ["Google Discover", "discover.google.com"] };
const DEVICE = { DESKTOP: ["Desktop", Monitor], MOBILE: ["Mobile", Smartphone], TABLET: ["Tablet", Tablet] };
const NOT = (what) => `Search Console does not report ${what}. This tab fills in on sample data only.`;

export function sourceTabs(gd, d, extra) {
  const word = d.brand.split(".")[0].toLowerCase(), Q = gd?.queries || [];
  const channel = [
    { key: "Branded search", color: "#a594ff", test: (q) => q.k.toLowerCase().includes(word) },
    { key: "Questions", color: "#e78468", test: (q) => QUESTION.test(q.k) },
    { key: "Generic search", color: "#8dcdff", test: () => true },
  ].map((c) => ({ key: c.key, label: c.key, color: c.color, clicks: 0, impressions: 0, test: c.test }));
  for (const q of Q) { const c = channel.find((x) => x.test(q)); c.clicks += q.clicks; c.impressions += q.impressions; }
  // UseWok's own articles and posts, matched to the pages Google sent visitors to
  const items = (d.library?.items || []).filter((c) => c.url), pages = gd?.pages || [];
  const blog = pages.filter((p) => pathOf(p.k).startsWith("/blog"));
  const campaign = gd?.sample
    ? blog.map((p, i) => d.library?.items?.[i] && { key: d.library.items[i].id, label: d.library.items[i].title, icon: platformLogo(d.library.items[i].platforms?.[0] || "blog", d.brand), clicks: p.clicks, impressions: p.impressions }).filter(Boolean)
    : items.map((c) => { const p = pages.find((x) => pathOf(x.k) === pathOf(c.url) && hostOf(x.k) === hostOf(c.url)); return p && { key: c.id, label: c.title, icon: platformLogo(c.platforms?.[0] || "blog", d.brand), clicks: p.clicks, impressions: p.impressions }; }).filter(Boolean);
  return [
    { key: "channel", label: "Channel", donut: true, rows: channel, empty: "No search query on this period." },
    { key: "referrer", label: "Referrer", empty: "No Google surface sent visitors on this period.",
      rows: (gd?.surfaces || extra?.surfaces || []).map((s) => ({ key: s.k, label: SURF[s.k]?.[0] || s.k, icon: logo(SURF[s.k]?.[1] || "google.com"), clicks: s.clicks, impressions: s.impressions })) },
    { key: "campaign", label: "Campaign", rows: campaign, empty: "No page of a UseWok article or post received Google traffic on this period." },
    { key: "keyword", label: "Keyword", rows: Q.map((q) => ({ key: q.k, label: q.k, clicks: q.clicks, impressions: q.impressions })), empty: "No search query on this period." },
  ];
}

export function placeTabs(extra) {
  return {
    region: { key: "region", label: "Region", rows: extra?.regions || [], empty: NOT("regions") },
    city: { key: "city", label: "City", rows: extra?.cities || [], empty: NOT("cities") },
  };
}

export function pageTabs(gd, extra) {
  const pages = gd?.pages || [];
  return [
    { key: "host", label: "Hostname", rows: group(pages, (p) => hostOf(p.k), (_, k) => ({ icon: logo(k) })), empty: "No page in Google results on this period." },
    { key: "page", label: "Page", rows: group(pages, (p) => pathOf(p.k)), empty: "No page in Google results on this period." },
    { key: "entry", label: "Entry page", rows: group(pages.filter((p) => p.clicks > 0), (p) => pathOf(p.k)), empty: "No visitor came in from Google on this period." },
    { key: "exit", label: "Exit link", rows: extra?.exits || [], empty: NOT("the links visitors leave by") },
  ];
}

export function techTabs(geo, extra) {
  return [
    { key: "browser", label: "Browser", rows: extra?.browsers || [], empty: NOT("browsers") },
    { key: "os", label: "OS", rows: extra?.os || [], empty: NOT("operating systems") },
    { key: "device", label: "Device", empty: geo.note || "No device data on this period yet.",
      rows: geo.devices.map((r) => { const [label, Icon] = DEVICE[r.k] || [r.k, Monitor]; return { key: r.k, label, icon: <Icon className="df-ic df-ic-l" aria-hidden="true" />, clicks: r.clicks, impressions: r.impressions }; }) },
  ];
}