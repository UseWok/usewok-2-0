// Floating "Get started" checklist: the same five steps for every account, each completed only by real account state.
// Steps marked `visit` complete from a stored completion written when the real action happens.
export const STEPS = [
  { id: "campaign", title: "Finish your campaign", hint: "Your campaign is where your brand, audience and keywords are set.", path: "/app/campaign?editor=1&step=build&tab=0" },
  { id: "design", title: "Choose your design", hint: "Pick the look of your website and emails. You can change it anytime.", path: "/app/workspace-settings?section=design" },
  { id: "article", title: "Create your first article", hint: "Your first article is free.", path: "/app/brand-studio?create=article" },
  { id: "accounts", title: "Connect your accounts", hint: "Post to X, LinkedIn, and Mastodon from here.", path: "/app/settings#accounts" },
  { id: "referral_link", title: "Create your affiliate page", hint: "Share UseWok with your own link.", path: "/affiliate", visit: true },
];
export const FREE_STEPS = STEPS;
export const PAID_STEPS = STEPS;

// Maps each step to the real signal that proves it happened.
const SIGNAL = { campaign: "hasReadyCampaign", design: "hasBlog", article: "hasArticle", accounts: "hasSocial", referral_link: "hasReferral" };

/**
 * Resolves step states from real signals plus stored rows (explicit completions and dismissal).
 * A step is complete only when its real signal is true or the server stored a completion.
 */
export function deriveChecklist({ signals = {}, stored = [] } = {}) {
  const steps = STEPS;
  const byStep = new Map((Array.isArray(stored) ? stored : []).map((row) => [row.step, row]));
  const dismissed = steps.some((s) => byStep.get(s.id)?.dismissed) || byStep.get("_panel")?.dismissed === true;
  const items = steps.map((step) => {
    const row = byStep.get(step.id);
    const done = Boolean(signals[SIGNAL[step.id]]) || (Boolean(step.visit) && Boolean(row?.completed_at));
    return { ...step, done };
  });
  const doneCount = items.filter((item) => item.done).length;
  const next = items.find((item) => !item.done) || null;
  return { items, doneCount, total: items.length, next, dismissed, complete: doneCount === items.length };
}

/** Saved campaign is wrapped in campaign_brief.campaign; never infer completion from a click. */
export function checklistSignals({ onboarding, brief, instructions, order, deliverables = [], blog = null, campaigns = [], items = [], social = [] } = {}) {
  const free = onboarding?.answers?.campaign_brief || {};
  const campaign = brief?.campaign || free.campaign || {};
  return {
    hasBlog: Boolean(blog?.setup_completed_at),
    hasReadyCampaign: campaigns.some((c) => c?.status === "ready"),
    hasArticle: items.some((i) => i?.kind === "article" && i.status !== "idea" && Boolean(String(i.body || "").trim())),
    // Every network counts on its own: the step completes only once X, LinkedIn and Mastodon are all connected.
    hasSocial: ["x", "linkedin", "mastodon"].every((network) => social.some((n) => n?.network === network && n.connected)),
    hasAnswers: Boolean(onboarding?.brand_name || onboarding?.brand_url || brief?.company_name || instructions?.company_name),
    hasCampaign: Object.keys(campaign).length > 0 || Object.keys(instructions || {}).length > 0,
    hasQuestions: ["ambiance", "tone", "angles", "goal"].every((k) => Array.isArray(campaign[k]) ? campaign[k].length > 0 : Boolean(campaign[k])),
    hasSetup: Boolean(onboarding?.brand_name || onboarding?.brand_url || brief?.company_name || instructions?.company_name) && ["ambiance", "tone", "angles", "goal"].every((k) => Array.isArray(campaign[k]) ? campaign[k].length > 0 : Boolean(campaign[k])),
    hasImages: Boolean(campaign.logo_url || campaign.cover_url),
    hasValidated: Boolean(order || free.validated_at || brief?.validated_at),
    hasChannels: Boolean(campaign.cadence_articles || campaign.cadence_posts || campaign.imagery || campaign.ambiance || campaign.channels?.length),
    hasCadence: Boolean(campaign.cadence_articles || campaign.cadence_posts),
    hasOrder: Boolean(order), hasStarted: Boolean(order?.brief_locked_at),
    hasContent: deliverables.some(d => ["approved","needs_review","in_review","scheduled","published","live"].includes(d.status) && Boolean(d.content)),
    hasPublished: deliverables.some(d => ["published","live"].includes(d.status)),
  };
}

/** The one question shown under a rating, adapted to its value. */
export function feedbackQuestion(rating) {
  return {
    1: "What's incorrect or missing?",
    2: "What needs the most work?",
    3: "What would make this better?",
    4: "Anything you'd like polished?",
    5: "What worked especially well?",
  }[rating] || "";
}

/** Records a free quest completion when its real action happens (open Work, save a chart style, see the referral link). */
export async function markQuest(step) {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return;
    const { data: row } = await supabase.from("onboarding_checklist").select("completed_at").eq("user_id", auth.user.id).eq("step", step).maybeSingle();
    if (row?.completed_at) return;
    await supabase.from("onboarding_checklist").upsert({ user_id: auth.user.id, step, completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: "user_id,step" });
    window.dispatchEvent(new Event("usewok:campaign-updated"));
  } catch { /* progress is optional */ }
}
