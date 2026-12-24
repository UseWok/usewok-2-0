import { getAccessToken } from "@base44/sdk";

// Blog images are stored as sent (several MB for a generated cover). Readers get a lighter WebP copy instead
// (/media serves it when it exists). The server cannot convert images, so the administration's browser makes the
// missing copies, quietly, each time the administration opens. Same picture, 1600 px wide at most.
let started = false;
export async function lightenMedia() {
  if (started) return;
  started = true;
  const auth = { authorization: `Bearer ${getAccessToken() || ""}` };
  try {
    const res = await fetch("/api/admin/media", { headers: auth, cache: "no-store" });
    if (!res.ok) return;
    const { missing = [] } = await res.json();
    for (const name of missing.slice(0, 40)) {
      const original = await fetch(`/media/${name}`, { headers: { accept: "image/png,image/jpeg" } });
      if (!original.ok) continue;
      const picture = await createImageBitmap(await original.blob());
      const scale = Math.min(1, 1600 / picture.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(picture.width * scale);
      canvas.height = Math.round(picture.height * scale);
      canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
      const copy = await new Promise((done) => canvas.toBlob(done, "image/webp", 0.86));
      if (!copy || copy.type !== "image/webp") return; // this browser cannot write WebP
      await fetch("/api/admin/media", { method: "POST", headers: { ...auth, "content-type": "image/webp", "x-variant-of": name }, body: copy });
    }
  } catch { /* the originals keep being served */ }
}
