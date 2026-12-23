// The landing page's own AI logos: black marks get their white version on dark surfaces, exactly as the landing does.
const WHITE = { "/models/chatgpt.png": "/models/chatgpt-w.png", "/models/grok.png": "/models/grok-w.png", "/models/x.svg": "/models/x-w.svg" };
export const aiLogo = (src, dark) => (dark && WHITE[src]) || src;