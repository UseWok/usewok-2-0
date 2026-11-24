// Growth AI: true only when the user explicitly asks for recommendations / opportunities / priorities,
// so the private opportunities store is never read on its own.
const ASK = /\b(recommend\w*|recommand\w*|opportunit\w*|priorit\w*|next steps?|prochaines? [ée]tapes?|what should (i|we) (do|fix|write|focus|publish)|que (dois|devrais|faut)[- ]?(je|il|on)?|quoi (faire|écrire|publier)|where (do|should) (i|we) start|par où commencer|gaps?|lacunes?|article ideas?|id[ée]es? d['’ ]?articles?|suggest\w*|conseil\w*|advice|plan d['’ ]?action|action plan)\b/i;
export function wantsOpportunities(text) { return ASK.test(String(text || "")); }
