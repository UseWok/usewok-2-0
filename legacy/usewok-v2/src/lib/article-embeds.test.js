import { test, expect } from "bun:test";
import { normalizeEmbeds } from "../../supabase/functions/_shared/article-embeds.js";

const widget = `<!-- Humanly: watch a face-verified video -->

<a

  href="https://thehumanlyapp.com/video/b744"

  target="_blank" rel="noopener"

  style="display:inline-flex;color:#fff;background:#1A2A5E;"

>

  <img alt="" width="20" height="20" style="border-radius:50%;" src="https://thehumanlyapp.com/i.webp">

  <span>Watch on Humanly</span>

</a>`;
const embedded = (out) => /<div class="uw-embed"><a href="https:\/\/thehumanlyapp.com\/video\/b744"[^]*<span>Watch on Humanly<\/span><\/a><\/div>/.test(out);

test("pasted multi-line widget becomes one embed", () => expect(embedded(normalizeEmbeds(`Before\n\n${widget}\n\nAfter`))).toBe(true));
test("widget inside an html code fence is shown, not printed as code", () => expect(embedded(normalizeEmbeds("```html\n" + widget + "\n```"))).toBe(true));
test("HTML-escaped widget is restored", () => expect(embedded(normalizeEmbeds(widget.replace(/</g, "&lt;").replace(/>/g, "&gt;")))).toBe(true));
test("Windows line endings still work", () => expect(embedded(normalizeEmbeds(widget.replace(/\n/g, "\r\n")))).toBe(true));
test("real code examples stay code", () => {
  expect(normalizeEmbeds("```html\n<p>hi</p>\n```")).toBe("```html\n<p>hi</p>\n```");
  expect(normalizeEmbeds("```js\nconst a = '<a style=x>y</a>'\n```")).toContain("```js");
});
test("scripts and event handlers are removed from widgets", () => {
  const out = normalizeEmbeds(`<a href="https://x.com" style="color:red" onclick="steal()"><script>bad()</script>Go</a>`);
  expect(out).not.toContain("onclick");
  expect(out).not.toContain("<script");
});
