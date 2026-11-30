import { describe, expect, it } from "vitest";
import { cleanBody, pageEdition } from "@/lib/editorial.server";

describe("blog tables", () => {
  it("gives editor tables the blog table design with header row and bold first column", () => {
    const out = cleanBody('<table><tbody><tr><th><p>Area</p></th><th><p>Core</p></th></tr><tr><td><p>SEO</p></td><td><p>URLs</p></td></tr></tbody></table>', false);
    expect(out).toContain('<div data-table="wrap" data-table-cols="2">');
    expect(out).toContain('<th scope="col">Area</th>');
    expect(out).toContain('<th scope="row">SEO</th><td>URLs</td>');
  });
  it("is stable when an already formatted table is saved again", () => {
    const once = cleanBody('<table><tr><th>A</th></tr><tr><td>B</td></tr></table>', false);
    expect(cleanBody(once, false)).toBe(once);
  });
  it("maps a published Blog article to the existing Official page edition", () => {
    expect(pageEdition({ edition: "blog" })).toBe("official");
    expect(pageEdition({ edition: "advertise" })).toBe("advertise");
  });
});
