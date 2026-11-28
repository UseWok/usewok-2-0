import {test,expect} from "bun:test";
import {previewWork} from "./free-workspace.js";
import {CLIENT_DIRECTORIES} from "./directory-catalog.js";
test("free preview shows every directory as Directory with only its logo domain",()=>{
 const dirs=previewWork().filter(w=>w.kind==="Directory");expect(dirs).toHaveLength(CLIENT_DIRECTORIES.length);expect(new Set(dirs.map(d=>d.id)).size).toBe(CLIENT_DIRECTORIES.length);expect(dirs.every(d=>d.title==="Directory"&&!d.url&&!d.logo&&!d.name)).toBe(true);expect(JSON.stringify(dirs).includes("SourceForge")).toBe(false);expect(dirs.every(d=>d.phase==="not_started"&&!d.done)).toBe(true);
});
test("long-term SEO has one article slot and no fictitious visual",()=>{
 expect(previewWork().filter(w=>w.type==="long_term_seo")).toHaveLength(1);expect(previewWork().some(w=>w.kind==="Visual")).toBe(false);
});