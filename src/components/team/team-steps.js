// What each agent does, step by step. PLAY is the agent's own procedure (the same one Defense shows for a mission);
// DEMO is a concrete run, shown while the workspace is on sample data. k: observe | search | think | decide | action |
// connector | publish | event | proof.
export const KIND = { observe: "Read", search: "Search", think: "Reasoning", decide: "Decision", action: "Action", connector: "Connection", publish: "Publication", event: "Event", proof: "Proof" };

export const PLAY = {
  atlas: [
    { k: "search", t: "Ask each assistant your buyer questions" },
    { k: "observe", t: "Read every source the answers cite" },
    { k: "decide", t: "Flag the questions where you are not cited", d: "They go to Aura" },
    { k: "proof", t: "Store the run and its citations" },
  ],
  aura: [
    { k: "observe", t: "Read the gaps Atlas flagged" },
    { k: "search", t: "Check who AI cites on these questions" },
    { k: "decide", t: "Choose the format, the angle and the channel" },
    { k: "event", t: "Create the brief in Studio" },
  ],
  nova: [
    { k: "observe", t: "Read the brief and its buyer questions" },
    { k: "search", t: "Research the facts and their sources" },
    { k: "action", t: "Write the article or the post" },
    { k: "decide", t: "Send it for approval, or hand it to Pulse" },
    { k: "proof", t: "Save the draft in Studio" },
  ],
  orbit: [
    { k: "observe", t: "Crawl the pages of your site" },
    { k: "decide", t: "Sort the issues by what blocks assistants first" },
    { k: "action", t: "Fix what your connection allows" },
    { k: "proof", t: "Check every fix on the live page" },
  ],
  pulse: [
    { k: "observe", t: "Pick the approved content" },
    { k: "connector", t: "Connect to your channel" },
    { k: "publish", t: "Publish it and keep its address" },
    { k: "proof", t: "Log the live copy" },
  ],
};

export const DEMO = {
  atlas: [
    { k: "search", t: "Searched Google for \"best tools that connect to a CRM\"", d: "10 results read, 3 competitors on the first page" },
    { k: "search", t: "Asked ChatGPT, Gemini, Perplexity and Claude the same question", d: "75 answers collected this month" },
    { k: "observe", t: "Read the 14 sources these answers cite", d: "hubspot.com, g2.com, reddit.com and 11 more", src: ["hubspot.com", "g2.com", "reddit.com", "zapier.com"], n: 14 },
    { k: "think", t: "Three competitors are named on CRM integrations. You are not, although the integration exists." },
    { k: "decide", t: "Flagged CRM integrations as the first gap to close", d: "Passed to Aura" },
    { k: "proof", t: "Stored the run and its citations in Market" },
  ],
  aura: [
    { k: "observe", t: "Read the 12 gaps Atlas flagged this week" },
    { k: "search", t: "Searched Google for who ranks on \"CRM integration guide\"", d: "No result explains the setup in under five minutes", src: ["zapier.com", "hubspot.com", "pipedrive.com"], n: 10 },
    { k: "think", t: "The question is asked right before a purchase. One clear guide can win it faster than a new feature page." },
    { k: "decide", t: "Moved CRM integrations to the top of the plan", d: "Format: step-by-step guide on the blog" },
    { k: "event", t: "Created the brief for Nova in Studio" },
  ],
  nova: [
    { k: "observe", t: "Read Aura's brief and its 4 buyer questions" },
    { k: "search", t: "Searched Google for the setup steps buyers get stuck on", d: "Authentication and field mapping come up most", src: ["stackoverflow.com", "reddit.com", "community.hubspot.com"], n: 8 },
    { k: "observe", t: "Read your product documentation on the integration" },
    { k: "think", t: "Lead with the five-minute setup, then answer the two blocking questions with exact steps." },
    { k: "action", t: "Rewriting the integration guide", d: "1,240 words so far, 3 sections left" },
  ],
  orbit: [
    { k: "observe", t: "Crawled 124 pages of your site" },
    { k: "search", t: "Searched Google for your documentation pages", d: "6 indexed addresses answer with an error" },
    { k: "think", t: "The broken links sit on the pages assistants cite most. They come first." },
    { k: "action", t: "Fixed 14 broken links on the documentation pages" },
    { k: "proof", t: "Checking each fix on the live page", d: "11 of 14 verified" },
  ],
  pulse: [
    { k: "observe", t: "Picked the integration guide Nova published" },
    { k: "search", t: "Searched Google and LinkedIn for where buyers discuss CRM tools", d: "2 communities and 1 newsletter worth reaching", src: ["linkedin.com", "reddit.com", "substack.com"], n: 3 },
    { k: "think", t: "The guide answers a setup question. A short thread with the three steps will travel further than a link." },
    { k: "connector", t: "Connected to LinkedIn and Medium" },
    { k: "decide", t: "Scheduled the thread for Thursday morning", d: "When your audience is most active" },
  ],
};

/** One line on what a run achieved, counted from its own steps (free: no model call). */
export function recap(steps) {
  const n = (...k) => steps.filter((s) => k.includes(s.k)).length;
  const read = steps.reduce((a, s) => a + (s.n || s.src?.length || 0), 0);
  return [
    n("search") && `${n("search")} search${n("search") > 1 ? "es" : ""}`,
    read && `${read} sources read`,
    n("decide") && `${n("decide")} decision${n("decide") > 1 ? "s" : ""}`,
    n("action", "publish", "event", "connector") && `${n("action", "publish", "event", "connector")} action${n("action", "publish", "event", "connector") > 1 ? "s" : ""}`,
    n("proof") && `${n("proof")} verified`,
  ].filter(Boolean);
}

/** The steps to show for an agent: the sample run on sample data, its procedure otherwise. */
export const stepsOf = (key, sample) => (sample ? DEMO[key] : PLAY[key]) || [];