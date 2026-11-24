const NUM = { one: 1, un: 1, une: 1, two: 2, deux: 2, three: 3, trois: 3, four: 4, quatre: 4 };

// Only explicit creation requests start a paid image call, never advice or negations.
export function imageCount(text) {
  const s = String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const noun = /\b(images?|imgs?|photos?|pictures?|visuels?|visuals?|illustrations?|logos?|bannieres?|mockups?)\b/;
  if (!noun.test(s)) return 0;
  if (/\b(ne\s+(?:\w+\s+){0,3}(?:cree|genere|fais|dessine)|pas\s+d['’]?images?|sans\s+(?:aucune?\s+)?images?|(?:do not|don't|dont|no need to|without)\s+(?:create|generate|make|draw|images?)|comment\s+(?:\w+\s+){0,3}(?:creer|generer|faire)|how\s+(?:\w+\s+){0,3}(?:create|generate|make))\b/.test(s)) return 0;
  if (!/\b(create|generate|make|draw|design|render|cree|creer|genere|generer|fais|fait|faire|dessine|dessiner|produis|imagine)\b/.test(s)) return 0;
  const m = s.match(/\b(\d+|one|two|three|four|un|une|deux|trois|quatre)\s+(?:\w+\s+)?(?:images?|imgs?|photos?|pictures?|visuels?|visuals?|illustrations?|logos?)/);
  return Math.min(4, Math.max(1, m ? Number(m[1]) || NUM[m[1]] || 1 : 1));
}
// Follow-ups right after an image ("une autre", "mieux", "again", "another one"…) regenerate an image too.
const FOLLOW_UP = /^(une )?autre\b|\bbetter\b|\bmieux\b|\bagain\b|\bregenerate\b|\bretry\b|\bredraw\b|\bvariation|\bversion\b|plus beau|plus clean|plus pro|another one|one more|improve (this|it|the image)|\brefais\b|\bencore\b/;
export function isImageFollowUp(text) {
  const s = String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  return FOLLOW_UP.test(s);
}

/** Prompt of the image this conversation just produced: the last user turn when it asked for an image
 *  or was followed by generated images; null when the latest exchange had nothing to do with images. */
export function lastImagePrompt(msgs = []) {
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i];
    if (m.role !== "user") continue;
    const after = msgs.slice(i + 1).find((x) => Array.isArray(x.images) && x.images.length);
    if (after) return after.prompt || m.content || null;
    return imageCount(m.content) ? m.content : null;
  }
  return null;
}

/** How many images this message starts and with which prompt: explicit requests, or a follow-up of the last image. */
export function imageRequest(text, msgs = []) {
  const n = imageCount(text);
  if (n) return { count: n, prompt: String(text) };
  const prev = lastImagePrompt(msgs);
  if (prev && isImageFollowUp(text)) return { count: 1, prompt: `${prev}\n\nFollow-up request: ${text}` };
  return { count: 0, prompt: "" };
}
