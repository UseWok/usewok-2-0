import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const Base = z.object({ ws: z.string().min(1).max(64), days: z.union([z.literal(7), z.literal(30), z.literal(90)]), sample: z.boolean() });

// the signed-in member's website, then the reads (service role, scoped to that website only)
async function load(context, wsId) {
  const [{ member }, p] = await Promise.all([import("@/lib/ws-member.server"), import("@/lib/prompts.server")]);
  const m = await member(context, wsId);
  return { ...m, p, e: context.getBase44().asServiceRole.entities };
}

/** Every question answered on the period, ranked by answers. */
export const listPrompts = createServerFn({ method: "GET" }).middleware([requireUser]).validator(Base)
  .handler(async ({ context, data }) => {
    const { ws, p, e } = await load(context, data.ws);
    return p.promptList(e, ws, data.days, data.sample);
  });

/** One question: each assistant's latest answer, its exact text and sources. */
export const getPromptAnswers = createServerFn({ method: "GET" }).middleware([requireUser]).validator(Base.extend({ prompt: z.string().min(1).max(2000) }))
  .handler(async ({ context, data }) => {
    const [{ ws, profile, p, e }, { siteDomain }] = await Promise.all([load(context, data.ws), import("@/lib/home-metrics-payload.server")]);
    return p.promptAnswers(e, ws, data.days, data.sample, data.prompt, siteDomain(profile, ws));
  });