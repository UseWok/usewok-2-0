import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { useDemoMode } from "@/lib/demo-mode";

const EMPTY = { organization: null, onboarding: null, activity: [], account: null, loading: true };

export function useOverviewWorkspace(order) {
  const demo = useDemoMode();
  const [state, setState] = React.useState(EMPTY);

  const load = React.useCallback(async () => {
    if (demo.enabled || demo.loading) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setState({ ...EMPTY, loading: false }); return; }
    if (!order?.id) {
      // Free account: the website from the questionnaire is its first workspace.
      const { data: onboarding } = await supabase.from("onboarding_sessions").select("brand_url,brand_name,objective,channels,audience,target_market,answers,updated_at").eq("user_id", auth.user.id).maybeSingle();
      setState({ ...EMPTY, onboarding: onboarding || null, account: auth.user, loading: false });
      return;
    }

    const ownerId = order.customer_id || auth.user.id;
    const [organization, onboarding, activity] = await Promise.all([
      order.organization_id
        ? supabase.from("organizations").select("id,name,domain,website_url,audience_type,target_market,selected_social_networks,questionnaire_answers").eq("id", order.organization_id).maybeSingle()
        : supabase.from("organizations").select("id,name,domain,website_url,audience_type,target_market,selected_social_networks,questionnaire_answers").eq("customer_owner_id", ownerId).eq("active", true).limit(1).maybeSingle(),
      order.organization_id ? Promise.resolve({ data: null }) : supabase.from("onboarding_sessions").select("brand_url,brand_name,objective,channels,audience,target_market,answers,updated_at").eq("user_id", ownerId).order("updated_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("activity_events").select("id,event_type,deliverable_id,metadata,created_at").eq("workspace_id", order.id).eq("customer_visible", true).order("created_at", { ascending: false }).limit(40),
    ]);

    setState({ organization: organization.data || null, onboarding: onboarding.data || null, activity: activity.data || [], account: auth.user, loading: false });
  }, [order?.id, order?.organization_id, order?.customer_id, demo.enabled, demo.loading]);

  React.useEffect(() => { load(); window.addEventListener("usewok:onboarding-updated", load); return () => window.removeEventListener("usewok:onboarding-updated", load); }, [load]);
  React.useEffect(() => {
    if (!order?.id || demo.enabled || demo.loading) return undefined;
    const channel = supabase.channel(`overview-activity-${order.id}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "activity_events", filter: `workspace_id=eq.${order.id}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [order?.id, load, demo.enabled, demo.loading]);

  if (demo.loading) return { ...EMPTY, refresh: load };
  if (demo.enabled && demo.data) return {organization:demo.data.organization,onboarding:null,activity:demo.data.activity,account:demo.user,loading:false,refresh:load};
  return { ...state, refresh: load };
}

export function overviewIdentity(organization, onboarding, order) {
  if (order?.organization_id || order?.metadata?.simulation) onboarding = null;
  const answers = onboarding?.answers && typeof onboarding.answers === "object" ? onboarding.answers : {};
  const orgAnswers = organization?.questionnaire_answers && typeof organization.questionnaire_answers === "object" ? organization.questionnaire_answers : {};
  const website = onboarding?.brand_url || organization?.website_url || order?.metadata?.website || order?.metadata?.destination || answers.url || orgAnswers.url || "";
  let domain = organization?.domain || "";
  if (!domain && website) {
    try { domain = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`).hostname.replace(/^www\./, ""); } catch { domain = ""; }
  }
  const name = onboarding?.brand_name || organization?.name || answers.brandName || orgAnswers.brandName || domain || (order?.metadata?.simulation ? "UseWok" : "Your workspace");
  const logoUrl = answers.logo_url || answers.logoUrl || orgAnswers.logo_url || orgAnswers.logoUrl || "";
  return { name, website, domain, logoUrl };
}

export function overviewSetup(organization, onboarding) {
  const orgAnswers = organization?.questionnaire_answers && typeof organization.questionnaire_answers === "object" ? organization.questionnaire_answers : {};
  const answers = { ...orgAnswers, ...(onboarding?.answers && typeof onboarding.answers === "object" ? onboarding.answers : {}) };
  const objective = onboarding?.objective || answers.priority || answers.objective || "Not provided";
  const channels = onboarding?.channels?.length ? onboarding.channels : organization?.selected_social_networks || [];
  return {
    objective,
    channels,
    audience: onboarding?.audience || organization?.audience_type || answers.audience || "Not provided",
    market: onboarding?.target_market || organization?.target_market || answers.targetMarket || answers.market || "Not provided",
  };
}