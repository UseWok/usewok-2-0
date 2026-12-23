// The AI services an administrator can connect with their own key. Shared by the admin screen and the server.
// Every "ai" service speaks the same chat protocol, so any of them can run any agent.
export const PROVIDERS = [
  { id: "openai", kind: "ai", name: "OpenAI", base: "https://api.openai.com/v1", logo: "/models/chatgpt.png", keys: "https://platform.openai.com/api-keys" },
  { id: "anthropic", kind: "ai", name: "Anthropic", base: "https://api.anthropic.com/v1", logo: "/models/claude.png", keys: "https://console.anthropic.com/settings/keys" },
  { id: "gemini", kind: "ai", name: "Google Gemini", base: "https://generativelanguage.googleapis.com/v1beta/openai", logo: "/models/gemini.png", keys: "https://aistudio.google.com/apikey" },
  { id: "openrouter", kind: "ai", name: "OpenRouter", base: "https://openrouter.ai/api/v1", logo: "/api/logo?domain=openrouter.ai", keys: "https://openrouter.ai/keys" },
  { id: "mistral", kind: "ai", name: "Mistral", base: "https://api.mistral.ai/v1", logo: "/ai/mistral.svg", keys: "https://console.mistral.ai/api-keys" },
  { id: "xai", kind: "ai", name: "xAI", base: "https://api.x.ai/v1", logo: "/models/grok.png", keys: "https://console.x.ai" },
  { id: "deepseek", kind: "ai", name: "DeepSeek", base: "https://api.deepseek.com/v1", logo: "/models/deepseek.png", keys: "https://platform.deepseek.com/api_keys" },
  { id: "groq", kind: "ai", name: "Groq", base: "https://api.groq.com/openai/v1", logo: "/api/logo?domain=groq.com", keys: "https://console.groq.com/keys" },
  { id: "cheaper", kind: "ai", name: "Cheaper Inference", logo: "/ai/mini.png" },
  { id: "custom", kind: "ai", name: "Other compatible API", logo: "/ai/core.png" },
  { id: "brightdata", kind: "search", name: "Bright Data", logo: "/api/logo?domain=brightdata.com", keys: "https://brightdata.com/cp/setting/users" },
];
export const PROVIDER = Object.fromEntries(PROVIDERS.map((p) => [p.id, p]));
export const PROVIDER_IDS = PROVIDERS.map((p) => p.id);