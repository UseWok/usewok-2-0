// Text of the demo contents (Markdown): articles get sections, a comparison table and a picture,
// posts get a short social text. Only used for records marked is_demo.
const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const PICS = ["photo-1551288049-bebda4e38f71", "photo-1460925895917-afdab827c52f", "photo-1519389950473-47ba0277781c", "photo-1432888498266-38ffec3eaf0a"];

const TABLE = `| Signal | Classic SEO | AI answers |
| --- | --- | --- |
| What gets rewarded | Rankings on a results page | Being quoted inside the answer |
| Main input | Backlinks and keywords | Clear, citable statements |
| Freshness | Weeks to months | Days once a page is crawled |
| How you measure it | Position and clicks | Share of prompts citing the brand |`;

function article(title, keywords, slice, prompts, i) {
  const [q1, q2] = prompts;
  const kw = (keywords || []).join(", ");
  return `Buyers no longer stop at ten blue links. They ask an assistant, read one answer and act on it. This guide explains what that means for **${slice || "your market"}** and how to make sure your brand is part of the answer.

## ${q1 || "Why this matters now"}

Assistants such as ChatGPT, Perplexity and Gemini build each answer from a small set of sources they trust. A page earns its place when it answers the question directly, names the options honestly and backs every claim with something verifiable.

- Lead with the answer in the first two sentences.
- Use the exact words buyers type (${kw || "your core topics"}).
- Keep facts, prices and comparisons up to date.

![${title}](${IMG(PICS[i % PICS.length])})

## What changes compared with classic SEO

${TABLE}

The table shows why ranking alone is no longer enough: an assistant can quote a page that sits on the second results page, and ignore the first one.

\`\`\`chart
title: Share of buyer prompts citing the brand (illustrative)
Before publishing: 8%
After 4 weeks: 21%
After 8 weeks: 34%
\`\`\`

| Engine | Prompts tracked | Prompts citing the brand |
| --- | --- | --- |
| ChatGPT | 40 | 14 |
| Perplexity | 40 | 19 |
| Gemini | 40 | 9 |

## ${q2 || "How to measure progress"}

Track a fixed list of buyer prompts every week and record which ones cite you. Presence moves slowly at first, then faster once a page is picked up by several engines.

> Publish one clear page per question, then republish it where your buyers already read.

### Checklist

- [x] Pick the prompts that matter to your buyers.
- [x] Write one page that answers each of them.
- [ ] Publish the canonical version on your blog, then share it on the platforms buyers use.
- [ ] Review citations every week and update the page.`;
}

function post(title, keywords, slice) {
  const tags = (keywords || []).map((k) => "#" + k.split(/[^a-z0-9]+/i).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("")).join(" ");
  return `${title} 👇

Most teams still optimise for rankings. Buyers in ${slice || "our market"} now ask an assistant first and read a single answer.

What we changed:
→ one page per buyer question
→ the answer in the first two sentences
→ a weekly check of which prompts cite us

Result: more of the answers that matter now mention us by name.

\`\`\`chart
title: Prompts citing us (illustrative)
Week 1: 3
Week 4: 9
Week 8: 16
\`\`\`

${tags}`;
}

export function demoBody(topic, i, kind) {
  const [title, keywords, slice, prompts] = topic;
  return kind === "post" ? post(title, keywords, slice) : article(title, keywords, slice, prompts || [], i);
}