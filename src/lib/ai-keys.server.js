import { secrets } from "base44:runtime";

// Provider keys are stored encrypted (AES-GCM); only the server can open them.
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function master() {
  const raw = secrets.get("AI_KEYS_ENCRYPTION_KEY");
  if (!raw) throw new Error("Key storage is not configured.");
  return crypto.subtle.importKey("raw", bytes(raw), "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function sealKey(text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await master(), new TextEncoder().encode(text));
  return `${b64(iv)}.${b64(out)}`;
}

export async function openKey(sealed) {
  const [iv, data] = String(sealed || "").split(".");
  if (!iv || !data) throw new Error("This connection has no key.");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(iv) }, await master(), bytes(data)));
}