import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { readJson } from "@/lib/account.server";
import { publicUrl } from "@/lib/site-fetch.server";
import { askGoogle, visibility } from "@/lib/free-tools-live.server";
import { DEVICE, recent, reserve, settle } from "@/lib/free-tools-limit.server";

const COUNTRIES = ["us", "gb", "fr", "de", "es", "it", "nl", "ca", "au", "in", "br"];
const country = z.enum(COUNTRIES).default("us");
const Body = z.discriminatedUnion("tool", [
  z.object({ tool: z.literal("recommend"), device: z.string().regex(DEVICE), url: z.string().min(4).max(300), topic: z.string().max(80).default(""), country }),
  z.object({ tool: z.literal("citations"), device: z.string().regex(DEVICE), question: z.string().trim().min(6).max(180), country }),
]);
const answer = (body, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

// A live check can take a minute, and gateways close a silent connection before that: a space is sent every two
// seconds until the JSON is ready (spaces before JSON are valid, the browser reads it as usual).
function keptAlive(work) {
  const text = new TextEncoder();
  let beat;
  const body = new ReadableStream({
    async start(out) {
      const send = (s) => { try { out.enqueue(text.encode(s)); } catch { clearInterval(beat); } };
      send(" ");
      beat = setInterval(() => send(" "), 2000);
      const result = await work();
      clearInterval(beat);
      send(JSON.stringify(result));
      try { out.close(); } catch { /* the visitor left */ }
    },
    cancel() { clearInterval(beat); },
  });
  return new Response(body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" } });
}

async function fingerprint(text) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

// Open to visitors on purpose: each live check is paid, so it goes through the visitor's allowance first.
export const Route = createFileRoute("/api/free-tools/run")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const parsed = Body.safeParse(await readJson(request, 3000));
        if (!parsed.success) return answer({ error: "Check what you typed and try again." }, 400);
        const d = parsed.data;
        if (d.tool === "recommend") {
          const u = publicUrl(/^https?:/i.test(d.url) ? d.url : `https://${d.url}`);
          if (!u) return answer({ error: "That doesn't look like a valid public website." }, 400);
          d.url = u.href;
        }
        const input = d.tool === "recommend" ? `${d.url} ${d.topic}`.trim() : d.question;
        const key = await fingerprint(`${d.tool}|${d.country}|${input.toLowerCase()}`);
        const saved = await recent(context, d.tool, key);
        if (saved) return answer({ result: saved });
        const run = await reserve(context, request, { tool: d.tool, device: d.device, key, input });
        if (run.gate) return answer({ gate: run.gate });
        return keptAlive(async () => {
          try {
            const result = d.tool === "recommend" ? await visibility(d) : await askGoogle(d.question, d.country);
            await settle(context, run.id, { state: "done", result });
            return { result };
          } catch (e) {
            await settle(context, run.id, { state: "failed" });
            return { error: /could not open/.test(e.message) ? e.message : "Google did not answer in time. This check was not counted, try again." };
          }
        });
      },
    },
  },
});