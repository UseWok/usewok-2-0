import { expect, test } from "bun:test";
import { docsUrl, mainSiteUrl } from "./public-site-url.js";

test("documentation uses usewok.com/docs including article paths", () => {
  expect(docsUrl()).toBe("https://usewok.com/docs");
  expect(mainSiteUrl("https://docs.usewok.com/affiliate-program?x=1#rules")).toBe("https://usewok.com/docs/affiliate-program?x=1#rules");
});
test("only UseWok subdomains are consolidated", () => {
  expect(mainSiteUrl("https://spacesphere-live.usewok.com/")).toBe("https://usewok.com/");
  expect(mainSiteUrl("https://usewok.com/blog/guide")).toBe("https://usewok.com/blog/guide");
  expect(mainSiteUrl("https://spacesphere.com/product")).toBe("https://spacesphere.com/product");
});