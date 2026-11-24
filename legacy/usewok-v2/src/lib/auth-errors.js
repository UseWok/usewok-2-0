/**
 * Turn raw auth/provider failures into one clear sentence for the person
 * using the app. Never surface "500", stack traces or provider jargon.
 */
export function friendlyAuthError(error) {
  if (!error) return "";
  const raw = typeof error === "string" ? error : error.message || "";
  const status = typeof error === "object" && error ? error.status : undefined;
  const text = raw.toLowerCase();

  if (text.includes("invalid login credentials")) {
    return "That email and password don't match an account.";
  }
  if (text.includes("email not confirmed")) {
    return "Confirm your email first — check your inbox for the verification email.";
  }
  if (text.includes("user already registered") || text.includes("already been registered")) {
    return "An account already exists with this email. Try logging in instead.";
  }
  if (text.includes("password should be") || text.includes("password is too short")) {
    return "Use a password of at least 8 characters.";
  }
  if (text.includes("pwned") || text.includes("compromised")) {
    return "That password has appeared in a data breach. Please choose another one.";
  }
  if (text.includes("token has expired") || text.includes("expired")) {
    return "That code has expired. Request a new one.";
  }
  if (text.includes("invalid") && (text.includes("token") || text.includes("otp"))) {
    return "That code isn't valid. Check it and try again.";
  }
  if (text.includes("rate limit") || text.includes("too many") || status === 429) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (text.includes("sending") && text.includes("email")) {
    return "We couldn't send the email right now. Please try again in a minute.";
  }
  if (text.includes("unsupported provider") || text.includes("provider is not enabled")) {
    return "Google sign-in isn't available right now. Use your email and password.";
  }
  if (text.includes("popup") || text.includes("closed")) {
    return "The Google window closed before sign-in finished. Please try again.";
  }
  if (text.includes("failed to fetch") || text.includes("network")) {
    return "Connection problem. Check your network and try again.";
  }
  if (status && status >= 500) {
    return "Something went wrong on our side. Please try again in a moment.";
  }
  return raw || "Something went wrong. Please try again.";
}

export default friendlyAuthError;
