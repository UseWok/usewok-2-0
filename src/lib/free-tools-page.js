// The public pages of the free tools (/tools and /tools/<name>), built inside the site's own header and footer.
import { FREE_TOOLS, FT_VERSION, TOOL_BY_ID, TOOL_CATS, TOOL_STYLES, toolScripts } from "@/lib/free-tools";
import { TOOL_COPY } from "@/lib/free-tools-copy";
import { toolArt } from "@/lib/free-tools-art";

const BASE = "https://usewok.com";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const CHEVRON = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 18 18" fill="none" data-dropdown="icon" class="dropdown-icon"><path d="M10.042 11.2791C9.75 11.5721 9.277 11.5731 8.983 11.2821L5.472 7.80364C5.324 7.65714 5.25 7.46414 5.25 7.27114C5.25 7.08014 5.3225 6.88914 5.4675 6.74314C5.759 6.44864 6.2335 6.44714 6.528 6.73864L9.508 9.69069L12.469 6.72019C12.761 6.42719 13.236 6.42619 13.5295 6.71869C13.823 7.01069 13.8235 7.48669 13.531 7.77919L10.042 11.2791Z" fill="currentColor"></path></svg>';

const tile = (t) => `<a class="ft-tile" style="--a:${t.a}" href="/tools/${t.slug}">${toolArt(t.id)}<span><b>${esc(t.name)}</b><small>${esc(t.d)}</small></span></a>`;
// the site's own FAQ component, driven by the page's existing script
const faq = (list) => `<div role="list" class="flex-col">${list.map(([q, a]) => `<div role="listitem"><div data-state="closed" data-dropdown="item" class="dropdown-item"><button type="button" data-dropdown="trigger" class="dropdown-trigger" aria-expanded="false"><p class="weight-500">${esc(q)}</p>${CHEVRON}</button><div data-dropdown="content" class="dropdown_content__row"><div class="dropdown__content"><div class="rich-text text-s w-richtext"><p>${esc(a)}</p></div><div class="dropdown-space"></div></div></div></div></div>`).join("")}</div>`;

// replaces the saved page's title, description, address and content
function build(html, { path, title, description, main }) {
  const url = BASE + path, t = esc(title), d = esc(description);
  const meta = (page, key, value) => page.replace(new RegExp(`<meta content=(?:"[^"]*"|[^\\s>]+) (?:property|name)="?${key}"?>`), () => `<meta content="${value}" ${key.startsWith("og:") ? "property" : "name"}="${key}">`);
  let out = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${t}</title>`).replace(/<link rel="?canonical"? href="[^"]*">/, () => `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">`);
  out = meta(meta(meta(out, "description", d), "og:description", d), "twitter:description", d);
  out = meta(meta(out, "og:title", t), "twitter:title", t);
  const a = out.indexOf("<main class=main-wrapper>"), b = out.indexOf("</main>", a);
  // each block sits in the site's own container, so it lines up with the header and the footer
  const body = main.replace(/<div class="fp(?=[ "])/g, '<div data-ph data-max data-pt="0" data-pb="0" class="main-container">$&').replaceAll("</section>", "</div></section>");
  return out.slice(0, a) + `<main class="main-wrapper">${body}</main>` + out.slice(b + 7);
}
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
const head = (data) => `<meta name="robots" content="index, follow">${[...TOOL_STYLES, `/ft-page.css?v=${FT_VERSION}`].map((h) => `<link rel="stylesheet" href="${h}">`).join("")}${data.map(ld).join("")}`;
const crumbs = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + path })) });
const org = { "@type": "Organization", name: "UseWok", url: BASE };

export function toolPage(tool) {
  const c = TOOL_COPY[tool.id], path = `/tools/${tool.slug}`;
  const link = `<a href="${BASE}${path}">${tool.name} by UseWok</a>`;
  const main = `<section class="section cc-space"><div class="fp">
<nav class="fp-crumb" aria-label="Breadcrumb"><a href="/tools">Free tools</a><span>/</span><span aria-current="page">${esc(tool.name)}</span></nav>
<header class="fp-hd"><h1 class="h2 text-center">${esc(tool.name)}</h1><p class="text-l sm-m text-center text-fade">${esc(c.lead)}</p></header>
<div class="ft" style="--a:${tool.a}" data-ft-tool="${tool.id}" data-tt-notr translate="no"><div class="ft-wait" aria-busy="true"></div><noscript>This tool needs JavaScript to run.</noscript></div>
</div></section>
<section class="section"><div class="fp fp-text">
<div class="fp-block"><h2>How it works</h2><ol class="fp-how">${c.how.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></div>
${c.body.map(([h, p]) => `<div class="fp-block"><h2>${esc(h)}</h2><p>${esc(p)}</p></div>`).join("")}
${c.src ? `<div class="fp-block"><h2>Source</h2><p><a href="${c.src[1]}" target="_blank" rel="noopener">${esc(c.src[0])}</a></p></div>` : ""}
<div class="fp-block"><h2>Questions</h2>${faq(c.faq)}</div>
<div class="fp-block"><h2>Link to this tool</h2><div><p>Useful for your readers? Paste this link anywhere on your site.</p><div class="fp-link"><code>${esc(link)}</code><button type="button" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent);this.textContent='Copied'">Copy</button></div></div></div>
</div></section>
<section class="section"><div class="fp fp-more"><div class="fp-row"><h2>What to do next</h2><a href="/tools">All free tools</a></div><div class="ft ft-tiles">${tool.next.map((id) => tile(TOOL_BY_ID[id])).join("")}</div></div></section>
${toolScripts(tool).map((s) => `<script src="${s}" defer></script>`).join("")}`;
  return {
    version: `${FT_VERSION}-${tool.slug}`,
    headSnippet: head([
      { "@context": "https://schema.org", "@type": "WebApplication", name: tool.name, url: BASE + path, description: c.lead, applicationCategory: "BusinessApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: org },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      crumbs([["Free tools", "/tools"], [tool.name, path]]),
    ]),
    transform: (html) => build(html, { path, title: c.title, description: c.lead, main }),
  };
}

export function toolsIndex() {
  const description = `${FREE_TOOLS.length} free tools to check whether AI recommends your brand, fix your pages and write content that gets quoted. No account needed.`;
  const main = `<section class="section cc-space"><div class="fp">
<header class="fp-hd"><h1 class="h2 text-center">Free tools to get recommended by AI</h1><p class="text-l sm-m text-center text-fade">Check where you stand, fix what blocks AI, and write what it can quote. No account needed.</p></header>
${TOOL_CATS.slice(1).map(([key, label]) => `<div class="fp-cat"><h2>${label}</h2><div class="ft ft-tiles">${FREE_TOOLS.filter((t) => t.cat === key).map(tile).join("")}</div></div>`).join("")}
</div></section>`;
  return {
    version: `${FT_VERSION}-index`,
    headSnippet: head([{ "@context": "https://schema.org", "@type": "ItemList", name: "Free AI visibility tools", itemListElement: FREE_TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${BASE}/tools/${t.slug}` })) }]),
    transform: (html) => build(html, { path: "/tools", title: "Free AI Visibility and GEO Tools | UseWok", description, main }),
  };
}

// The "Free tools" menu and the footer of every page of the site lead to the tools.
const MENU = Object.fromEntries(FREE_TOOLS.filter((t) => t.menu).map((t) => [t.menu, t.slug]));
export function linkFreeTools(html) {
  return html
    .replace(/<a href=\/ class="nav_mega__link w-inline-block">(?=((?:(?!<\/a>)[\s\S])*?)<div class="text-s weight-500">([^<]+)<)/g, (tag, _, name) => {
      const slug = MENU[name.replace(/&amp;/g, "&").trim()];
      return slug ? tag.replace("href=/ ", `href=/tools/${slug} `) : tag;
    })
    .replace(/<a href=\/mission class=footer-link>Mission<\/a>/, "<a href=/tools class=footer-link>Free tools</a>$&");
}