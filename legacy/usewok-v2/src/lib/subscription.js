import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";

const ACTIVE_STATUSES = ["active", "trialing", "past_due", "canceled"];

/** Plan state read from the database only — never from a redirect query
 *  string. The Stripe webhook is the single writer of this table. */
export function useActiveSubscription(session) {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(Boolean(session));

  useEffect(() => {
    let cancelled = false;
    if (!session?.user) {
      setSubscription(null);
      setLoading(false);
      return () => {};
    }

    setLoading(true);
    let environment;
    try { environment = getStripeEnvironment(); } catch { setSubscription(null); setLoading(false); return; }
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", session.user.id)
      .eq("environment", environment)
      .in("status", ACTIVE_STATUSES)
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (cancelled) return;
        setSubscription(data?.find((s) => s.status === "canceled" ? s.current_period_end && Date.parse(s.current_period_end) > Date.now() : !s.current_period_end || Date.parse(s.current_period_end) > Date.now()) ?? null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  return { subscription, loading };
}

export default useActiveSubscription;
