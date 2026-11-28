import { lovable } from "@/integrations/lovable/index";
import { friendlyAuthError } from "@/lib/auth-errors";
import { safePath } from "@/lib/auth-intent";

/**
 * UseWok's own Google sign-in: Supabase Auth's configured Google provider,
 * straight to Google and back to our own callback route. No third-party
 * authorization screen sits in the user journey.
 *
 * Returns "" when the browser is being redirected, a friendly message on failure.
 */
export async function signInWithGoogle(next = "/app") {
  try {
    const destination = safePath(next);
    const callback = `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination)}`;
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: callback,
      extraParams: { prompt: "select_account" },
    });
    if (result.error) return friendlyAuthError(result.error);
    return "";
  } catch (error) {
    return friendlyAuthError(error);
  }
}

export default signInWithGoogle;
