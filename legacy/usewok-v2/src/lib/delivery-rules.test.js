import { expect, test } from "bun:test";
import { approvedForPublication, editorialChanged, placementEvidence } from "../../supabase/functions/_shared/delivery-rules.js";
test("only approval of the current customer-visible content version permits publication", () => {
  const item = { category: "editorial", customer_visible: true, status: "approved", version: 2, approved_version: 2 };
  expect(approvedForPublication(item)).toBe(true);
  expect(approvedForPublication({ ...item, approved_version: 1 })).toBe(false);
  expect(approvedForPublication({ ...item, status: "drafting" })).toBe(false);
});
test('directory completion requires a real HTTP link or explicit verification evidence',()=>{
 expect(placementEvidence('delivered',null,null)).toBe(false);
 expect(placementEvidence('delivered','javascript:alert(1)',null)).toBe(false);
 expect(placementEvidence('delivered','https://directory.example/listing',null)).toBe(true);
 expect(placementEvidence('submitted',null,null)).toBe(true);
});
test("changing title, intro or image invalidates editorial approval just like body edits", () => {
  const item = { title: "Original", description: "Intro", image_url: "https://example.com/a.jpg", content: "Text" };
  for (const patch of [{title:"Revised"},{description:"New intro"},{image_url:null},{content:"Revised text"}]) expect(editorialChanged(item, patch)).toBe(true);
  expect(editorialChanged(item, { planned_at: "2026-10-26T09:00:00Z" })).toBe(false);
});