// Settings → Usage: what the workspace used this month against its pack, read from the workspace's own records.
// Quotas mirror the published pack cards (public/tt-plans.js): prompts, articles and brand mentions per month.
import { PACK_COMPETITORS } from "@/lib/entitlements";

const QUOTA = {
  free: { prompts: 25, articles: 18, mentions: 18 },
  starter: { prompts: 25, articles: 18, mentions: 18 },
  pro: { prompts: 50, articles: 36, mentions: 36 },
  business: { prompts: 100, articles: 60, mentions: 60 },
};
export const AI_PER_DAY = 3;
const CAP = 500;

const uniqueCount = (rows, key) => new Set(rows.map((r) => String(r[key] || "").trim().toLowerCase()).filter(Boolean)).size;

export async function workspaceUsage(context, workspace, pack) {
  const e = context.getBase44().asServiceRole.entities;
  const q = { workspace_id: workspace.id };
  const now = new Date();
  const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const [articles, posts, prompts] = await Promise.all([
    e.Content.filter({ ...q, kind: "article", created_date: { $gte: month } }, "-created_date", CAP),
    e.Publication.filter({ ...q, status: "live", platform: { $ne: "blog" }, published_at: { $gte: month } }, "-published_at", CAP),
    e.ContentPrompt.filter(q, "-created_date", CAP),
  ]);
  const quota = QUOTA[pack] || QUOTA.free;
  const resets = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
  return {
    resets,
    rows: [
      { key: "articles", label: "Articles", hint: "This month", used: articles.length, limit: quota.articles },
      { key: "mentions", label: "Brand mentions", hint: "This month", used: posts.length, limit: quota.mentions },
      { key: "prompts", label: "Prompts tracked", hint: "Tracked daily", used: uniqueCount(prompts.concat((workspace.scan_prompts ?? []).map((prompt) => ({ prompt }))), "prompt"), limit: quota.prompts },
      { key: "competitors", label: "Competitors", hint: "Tracked", used: workspace.tracked_competitors?.length ?? 0, limit: PACK_COMPETITORS[pack] ?? 1, pack: true },
    ],
  };
}