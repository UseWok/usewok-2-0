// Server-only AES-GCM for stored social credentials.
// Gateway connection keys (X, LinkedIn) use the auto-provisioned APP_USER_CONNECTION_KEY_SECRET (base64, 32 bytes);
// Mastodon tokens (no connector exists) use the generated SOCIAL_TOKEN_SECRET, hashed to 32 bytes.
async function key(secretName: string): Promise<CryptoKey> {
  const raw = Deno.env.get(secretName);
  if (!raw) throw new Error(`${secretName} is not set`);
  const bytes = secretName === "APP_USER_CONNECTION_KEY_SECRET"
    ? Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))
    : new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)));
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptConnectionKey(plaintext: string, secretName = "APP_USER_CONNECTION_KEY_SECRET"): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(secretName), new TextEncoder().encode(plaintext)),
  );
  const buf = new Uint8Array(iv.length + ciphertext.length);
  buf.set(iv);
  buf.set(ciphertext, iv.length);
  return btoa(String.fromCharCode(...buf));
}

export async function decryptConnectionKey(stored: string, secretName = "APP_USER_CONNECTION_KEY_SECRET"): Promise<string> {
  const buf = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0));
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.subarray(0, 12) }, await key(secretName), buf.subarray(12));
  return new TextDecoder().decode(plaintext);
}
