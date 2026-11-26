import { createFileRoute } from "@tanstack/react-router";
import { supportCaller } from "@/lib/support.server";

type Gif = { url: string; prev: string; title: string; w: number; h: number };
type Cached = { at: number; gifs: Gif[] };
const cache = new Map<string, Cached>();
const CACHE_MS = 5 * 60_000;

function remoteImage(value: unknown): string {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "klipy.com" || url.hostname.endsWith(".klipy.com")) ? url.href : "";
  } catch {
    return "";
  }
}

function variant(file: unknown, sizes: string[]): { url: string; w: number; h: number } | null {
  if (!file || typeof file !== "object") return null;
  const source = file as Record<string, unknown>;
  for (const size of sizes) {
    const group = source[size];
    if (!group || typeof group !== "object") continue;
    for (const format of ["gif", "webp"]) {
      const item = (group as Record<string, unknown>)[format];
      if (!item || typeof item !== "object") continue;
      const media = item as Record<string, unknown>;
      const url = remoteImage(media["url"]);
      if (!url) continue;
      const w = Number(media["width"]);
      const h = Number(media["height"]);
      return { url, w: Number.isFinite(w) && w > 0 ? w : 320, h: Number.isFinite(h) && h > 0 ? h : 180 };
    }
  }
  return null;
}

function normalize(raw: unknown): Gif[] {
  if (!raw || typeof raw !== "object") return [];
  const envelope = raw as Record<string, unknown>;
  const data = envelope["data"];
  if (!data || typeof data !== "object") return [];
  const items = (data as Record<string, unknown>)["data"];
  if (!Array.isArray(items)) return [];
  return items.slice(0, 12).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const full = variant(row["file"], ["md", "sm", "xs", "hd"]);
    const preview = variant(row["file"], ["sm", "xs", "md", "hd"]);
    if (!full || !preview) return [];
    return [{
      url: full.url,
      prev: preview.url,
      title: typeof row["title"] === "string" ? (row["title"] as string).slice(0, 120) : "GIF",
      w: full.w,
      h: full.h,
    }];
  });
}

export const Route = createFileRoute("/api/gifs")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const caller = await supportCaller(request);
        if (!caller) return Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "private, no-store" } });
        const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
        const cacheKey = `${caller.id}:${query.toLowerCase()}`;
        const cached = cache.get(cacheKey);
        if (cached && Date.now() - cached.at < CACHE_MS) {
          return Response.json({ gifs: cached.gifs }, { headers: { "cache-control": "private, max-age=60" } });
        }

        const lovableKey = process.env["LOVABLE_API_KEY"];
        const klipyKey = process.env["KLIPY_API_KEY"];
        if (!lovableKey || !klipyKey) return Response.json({ error: "GIF provider is not configured" }, { status: 503 });

        // Default picker: expressive, funny reactions (rotates every hour) instead of generic trending.
        const REACTIONS = ["funny reaction", "lol", "mind blown", "happy dance", "facepalm", "excited", "thumbs up funny", "omg"];
        const term = query || REACTIONS[Math.floor(Date.now() / 3_600_000) % REACTIONS.length];
        const params = new URLSearchParams({ customer_id: caller.id, per_page: "12", q: term as string });
        const endpoint = "search";
        const response = await fetch(`https://connector-gateway.lovable.dev/klipy/gifs/${endpoint}?${params}`, {
          headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": klipyKey },
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
          const provider = await response.text();
          console.error(`GIF gateway request failed [${response.status}]: ${provider}`);
          return Response.json({ error: `GIF provider request failed [${response.status}]`, provider: provider.slice(0, 500) }, {
            status: response.status,
            ...(response.status === 429 ? { headers: { "retry-after": response.headers.get("retry-after") ?? "60" } } : {}),
          });
        }
        const payload = await response.json() as Record<string, unknown>;
        if (payload["result"] !== true) return Response.json({ error: "GIF provider rejected the request", provider: JSON.stringify(payload).slice(0, 500) }, { status: 502 });
        const gifs = normalize(payload);
        if (cache.size >= 60) cache.delete(cache.keys().next().value ?? "");
        cache.set(cacheKey, { at: Date.now(), gifs });
        return Response.json({ gifs }, { headers: { "cache-control": "private, max-age=60" } });
      },
    },
  },
});
