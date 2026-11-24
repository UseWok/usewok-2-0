// Known disposable / temporary email providers. Signup, invitation redemption
// and client provisioning all reject these domains so throwaway inboxes can
// never farm free workspaces or spam the platform.
const DISPOSABLE_DOMAINS = new Set([
  "10minutemail.com", "10minutemail.net", "20minutemail.com", "anonbox.net",
  "burnermail.io", "dispostable.com", "emailondeck.com", "fakeinbox.com",
  "getnada.com", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org",
  "harakirimail.com", "inboxkitten.com", "maildrop.cc", "mailinator.com",
  "mailinator.net", "mailnesia.com", "mailsac.com", "mintemail.com",
  "mohmal.com", "mytemp.email", "temp-mail.org", "tempmail.com",
  "tempmail.net", "tempmailo.com", "tempmailaddress.com", "throwawaymail.com",
  "trashmail.com", "trashmail.net", "yopmail.com", "yopmail.fr",
  "sharklasers.com", "grr.la", "guerrillamailblock.com", "pokemail.net",
  "spam4.me", "spamgourmet.com", "tempinbox.com", "wegwerfmail.de",
  "example.invalid", "example.com", "example.net", "example.org",
  "test.com", "mailcatch.com", "jetable.org", "courrieltemporaire.com",
]);

/** Lower-cased domain of an email address, or null when malformed. */
export function emailDomain(email) {
  const value = String(email ?? "").trim().toLowerCase();
  const at = value.lastIndexOf("@");
  if (at < 1 || at === value.length - 1) return null;
  return value.slice(at + 1);
}

/** True when the address uses a known throwaway provider. */
export function isDisposableEmail(email) {
  const domain = emailDomain(email);
  if (!domain) return true; // malformed addresses are never accepted
  if (DISPOSABLE_DOMAINS.has(domain)) return true;
  // Subdomains of a known provider (e.g. anything.mailinator.com) count too.
  const parts = domain.split(".");
  for (let i = 1; i < parts.length - 1; i++) {
    if (DISPOSABLE_DOMAINS.has(parts.slice(i).join("."))) return true;
  }
  return false;
}
