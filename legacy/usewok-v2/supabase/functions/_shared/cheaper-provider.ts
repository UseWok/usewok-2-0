import { createOpenAI } from "npm:@ai-sdk/openai";
import { INFERENCE_BASE } from "./cheaper-inference.ts";

export function createCheaperProvider(apiKey: string) {
  return createOpenAI({ baseURL: INFERENCE_BASE, apiKey });
}