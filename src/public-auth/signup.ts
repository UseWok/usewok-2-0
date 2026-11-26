import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createLovableAuth } from "@lovable.dev/cloud-auth-js";
import { brokeredPreviewStorage } from "@/integrations/supabase/previewAuthStorage";

type PublicAuthConfig = { url: string; key: string };

declare global {
  interface Window {
    __USEWOK_AUTH__?: PublicAuthConfig;
  }
}

const form = document.querySelector<HTMLFormElement>("#access-signup-form");
const emailInput = document.querySelector<HTMLInputElement>("#email");
const submitButton = document.querySelector<HTMLButtonElement>('button[form="access-signup-form"][type="submit"]');
const googleButton = Array.from(document.querySelectorAll<HTMLButtonElement>("button.access-btn-secondary"))
  .find((button) => button.textContent?.includes("Google"));
const panel = form?.parentElement;

let supabaseClient: SupabaseClient | null = null;
let errorNode: HTMLParagraphElement | null = null;
let resendTimer = 0;
let expiryTimer = 0;

function auth(): SupabaseClient {
  if (supabaseClient) return supabaseClient;
  const config = window.__USEWOK_AUTH__;
  if (!config?.url || !config.key) {
    throw new Error("Authentication is temporarily unavailable. Please try again shortly.");
  }
  supabaseClient = createClient(config.url, config.key, {
    auth: {
      storage: brokeredPreviewStorage(),
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return supabaseClient;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

function showError(text: string) {
  if (!form) return;
  if (!errorNode) {
    errorNode = document.createElement("p");
    errorNode.className = "text-detail text-muted-foreground";
    errorNode.setAttribute("role", "alert");
    errorNode.style.color = "var(--destructive)";
    form.insertAdjacentElement("afterend", errorNode);
  }
  errorNode.textContent = text;
}

function clearError() {
  errorNode?.remove();
  errorNode = null;
}

function busy(button: HTMLButtonElement, value: boolean, label: string, busyLabel: string) {
  button.disabled = value;
  button.setAttribute("aria-busy", String(value));
  button.textContent = value ? busyLabel : label;
}

async function requestCode(email: string): Promise<void> {
  const response = await fetch('/api/public/auth/otp/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const result = await response.json() as { error?: string };
  if (!response.ok) throw new Error(result.error ?? 'Unable to send a code right now.');
}

async function verifyCode(email: string, token: string): Promise<string> {
  const response = await fetch('/api/public/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, token }),
  });
  const result = await response.json() as { error?: string; next?: string; session?: { access_token: string; refresh_token: string } };
  if (!response.ok || !result.session) throw new Error(result.error ?? 'Invalid or expired code.');
  const { error } = await auth().auth.setSession(result.session);
  if (error) throw error;
  return result.next && /^\/(onboarding(?:-plan|-ready)?|coming-soon|workspace)(?:#\d)?$/.test(result.next) ? result.next : '/onboarding';
}

function addVerificationStyles() {
  if (document.querySelector("#uw-signup-verification-styles")) return;
  const style = document.createElement("style");
  style.id = "uw-signup-verification-styles";
  style.textContent = `
    .uw-verify-code{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.5rem}
    .uw-verify-code .access-input{min-width:0;height:3rem;padding:0;text-align:center;font-size:1.25rem;font-weight:600;font-variant-numeric:tabular-nums}
    .uw-verify-meta{display:flex;align-items:center;justify-content:space-between;gap:1rem;font-variant-numeric:tabular-nums}
    .uw-verify-back{border:0;background:none;padding:0;cursor:pointer;color:inherit}
    @media(max-width:380px){.uw-verify-code{gap:.375rem}.uw-verify-code .access-input{height:2.75rem}}
  `;
  document.head.appendChild(style);
}

function showVerification(email: string, originalNodes: Node[]) {
  if (!panel) return;
  addVerificationStyles();
  window.clearInterval(resendTimer);
  window.clearInterval(expiryTimer);

  const sentAt = Date.now();
  const resendAvailableAt = sentAt + 60_000;
  const expiresAt = sentAt + 600_000;
  const escapedEmail = email.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);

  const verification = document.createElement("div");
  verification.className = "flex flex-col gap-6";
  verification.innerHTML = `
    <h1 class="text-title">Verify your email</h1>
    <p class="text-detail text-muted-foreground">Enter the 6-digit code sent to <strong>${escapedEmail}</strong>.</p>
    <form class="flex flex-col gap-4" id="uw-verify-form" novalidate>
      <div class="uw-verify-code" role="group" aria-label="6-digit verification code">
        ${Array.from({ length: 6 }, (_, index) => `<input class="access-input" aria-label="Digit ${index + 1}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" ${index === 0 ? 'autocomplete="one-time-code"' : ""} required>`).join("")}
      </div>
      <div class="uw-verify-meta text-detail text-muted-foreground"><span id="uw-code-expiry">Code expires in 10:00</span><span>6 digits</span></div>
      <p class="text-detail text-muted-foreground" id="uw-verify-error" role="alert" style="color:var(--destructive)" hidden></p>
      <button class="access-btn-primary" type="submit">Verify and continue</button>
    </form>
    <div class="flex flex-col gap-4">
      <button class="access-btn-secondary" type="button" id="uw-resend">Resend code in 60s</button>
      <button class="uw-verify-back text-center text-detail underline underline-offset-4" type="button" id="uw-change-email">Use a different email</button>
    </div>
  `;
  panel.replaceChildren(verification);

  const verifyForm = verification.querySelector<HTMLFormElement>("#uw-verify-form")!;
  const digits = Array.from(verification.querySelectorAll<HTMLInputElement>(".uw-verify-code input"));
  const verifyButton = verification.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const resendButton = verification.querySelector<HTMLButtonElement>("#uw-resend")!;
  const backButton = verification.querySelector<HTMLButtonElement>("#uw-change-email")!;
  const errorBox = verification.querySelector<HTMLParagraphElement>("#uw-verify-error")!;
  const expiry = verification.querySelector<HTMLSpanElement>("#uw-code-expiry")!;
  let expired = false;

  const showVerifyError = (text: string) => {
    errorBox.textContent = text;
    errorBox.hidden = false;
  };
  const clearVerifyError = () => {
    errorBox.textContent = "";
    errorBox.hidden = true;
  };
  const code = () => digits.map((input) => input.value).join("");

  digits.forEach((input, index) => {
    input.addEventListener("input", () => {
      const value = input.value.replace(/\D/g, "");
      input.value = value.slice(-1);
      clearVerifyError();
      if (value && index < digits.length - 1) digits[index + 1]?.focus();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && !input.value && index > 0) {
        digits[index - 1]?.focus();
        digits[index - 1]!.value = "";
        event.preventDefault();
      }
      if (event.key === "ArrowLeft" && index > 0) digits[index - 1]?.focus();
      if (event.key === "ArrowRight" && index < digits.length - 1) digits[index + 1]?.focus();
    });
    input.addEventListener("paste", (event) => {
      event.preventDefault();
      const pasted = event.clipboardData?.getData("text").replace(/\D/g, "").slice(0, 6) ?? "";
      if (!pasted) return;
      digits.forEach((digit, digitIndex) => { digit.value = pasted[digitIndex] ?? ""; });
      digits[Math.min(pasted.length, 6) - 1]?.focus();
      clearVerifyError();
    });
  });

  const updateExpiry = () => {
    const remaining = Math.max(0, expiresAt - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    expiry.textContent = remaining > 0
      ? `Code expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
      : "Code expired";
    if (remaining <= 0 && !expired) {
      expired = true;
      verifyButton.disabled = true;
      showVerifyError("This code has expired. Request a new one.");
      window.clearInterval(expiryTimer);
    }
  };
  expiryTimer = window.setInterval(updateExpiry, 1000);

  const updateResend = () => {
    const remaining = Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000));
    resendButton.disabled = remaining > 0;
    resendButton.textContent = remaining > 0 ? `Resend code in ${remaining}s` : "Resend code";
    if (remaining <= 0) window.clearInterval(resendTimer);
  };
  resendTimer = window.setInterval(updateResend, 1000);
  updateResend();

  verifyForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearVerifyError();
    const token = code();
    if (!/^\d{6}$/.test(token)) {
      showVerifyError("Enter all 6 digits of your code.");
      digits.find((input) => !input.value)?.focus();
      return;
    }
    if (expired) {
      showVerifyError("This code has expired. Request a new one.");
      return;
    }
    busy(verifyButton, true, "Verify and continue", "Verifying…");
    try {
      window.location.assign(await verifyCode(email, token));
    } catch (error) {
      busy(verifyButton, false, "Verify and continue", "Verifying…");
      showVerifyError(message(error));
      digits.forEach((input) => { input.value = ""; });
      digits[0]?.focus();
    }
  });

  resendButton.addEventListener("click", async () => {
    clearVerifyError();
    busy(resendButton, true, "Resend code", "Sending…");
    try {
      await requestCode(email);
      showVerification(email, originalNodes);
    } catch (error) {
      resendButton.disabled = false;
      resendButton.textContent = "Resend code";
      showVerifyError(message(error));
    }
  });

  backButton.addEventListener("click", () => {
    window.clearInterval(resendTimer);
    window.clearInterval(expiryTimer);
    panel.replaceChildren(...originalNodes);
    emailInput?.focus();
  });

  digits[0]?.focus();
}

if (form && emailInput && submitButton && panel) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    const email = emailInput.value.trim();
    if (!email || !emailInput.checkValidity()) {
      showError("Enter a valid email address.");
      emailInput.focus();
      return;
    }
    const originalNodes = Array.from(panel.childNodes);
    busy(submitButton, true, "Sign Up", "Sending…");
    try {
      await requestCode(email);
      busy(submitButton, false, "Sign Up", "Sending…");
      showVerification(email, originalNodes);
    } catch (error) {
      busy(submitButton, false, "Sign Up", "Sending…");
      showError(message(error));
    }
  });
}

googleButton?.addEventListener("click", async () => {
  clearError();
  busy(googleButton, true, "Connect with Google", "Connecting…");
  try {
    const result = await createLovableAuth().signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth/callback`,
    });
    if (result.redirected) return;
    if (result.error) throw result.error;
    if (result.tokens) {
      const { error } = await auth().auth.setSession(result.tokens);
      if (error) throw error;
      window.location.assign("/auth/callback");
      return;
    }
    throw new Error("No authentication session was returned.");
  } catch (error) {
    busy(googleButton, false, "Connect with Google", "Connecting…");
    showError(message(error));
  }
});
