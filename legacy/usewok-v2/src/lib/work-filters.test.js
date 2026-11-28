import { expect, test } from "bun:test";
import { WORK_CATEGORIES, filterWork, workFilterParams } from "./work-filters.js";
test("every category filters the corresponding real type", () => {
  const rows = Object.values(WORK_CATEGORIES).map((kind, id) => ({ id, kind }));
  for (const [filter, kind] of Object.entries(WORK_CATEGORIES).filter(([filter])=>filter!=="seo")) expect(filterWork(rows, filter)).toEqual(rows.filter((r) => r.kind === kind));
});
test("long-term SEO is grouped separately without mixing normal articles",()=>{
 const rows=[{id:"seo",kind:"Article",type:"long_term_seo"},{id:"normal",kind:"Article",type:"seo_article"}];expect(filterWork(rows,"seo").map(w=>w.id)).toEqual(["seo"]);expect(filterWork(rows,"articles").map(w=>w.id)).toEqual(["normal"]);
});
test("filters retain the selected owned workspace", () => { expect(workFilterParams("workspace=owned&item=x", "directories").toString()).toBe("workspace=owned&item=x&filter=directories"); });
test("clearing filters does not clear workspace", () => { expect(workFilterParams("workspace=owned&filter=articles", null).toString()).toBe("workspace=owned"); });