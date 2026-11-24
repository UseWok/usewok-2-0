import { expect, test } from "bun:test";
import { buildWork,briefState,cumulativeSeries } from "./work-items";

test("Authority includes its buyer guide, placement and monthly report in customer work", () => {
  const rows = ["editorial_article", "buyer_placement", "monthly_report"].map((type, id) => ({ id, type, title: type, category: "editorial", status: "planned" }));
  expect(buildWork([], rows, { includeEditorial: true }).map((w) => w.deliverableId)).toEqual([0, 1, 2]);
});
test("cancelled Authority work stays excluded", () => {
  expect(buildWork([], [{ id: "cancelled-report", type: "monthly_report", category: "editorial", status: "cancelled" }], { includeEditorial: true })).toHaveLength(0);
});
test("All-in and Bundle external articles are visible in purchased work", () => {
  expect(buildWork([], [{ id: "external", type: "editorial_article", category: "editorial", status: "planned" }])).toHaveLength(1);
});
test("the purchased campaign visual appears as one planned visual, not a published article", () => {
  const work = buildWork([], [{ id: "campaign-image", type: "campaign_visual", category: "editorial", status: "planned" }], { includeEditorial: true });
  expect(work).toHaveLength(1);
  expect(work[0].kind).toBe("Visual");
  expect(work[0].phase).toBe("scheduled");
  expect(work[0].done).toBeNull();
});
test('an agent placement present in both delivery readers counts only once',()=>{
 const work=buildWork([{id:'same-slot',title:'Directory',status:'submitted',resource_snapshot:{type:'directory'}}],[{id:'same-slot',title:'Directory',type:'directory',category:'authority',status:'submitted'}]);
 expect(work).toHaveLength(1);expect(work[0].id).toBe('same-slot');
});
test('campaign personalization has exactly a 48-hour deadline and manual launch closes it',()=>{
 const start=new Date(Date.now()-3600000).toISOString();
 expect(briefState({starts_at:start}).deadline-Date.parse(start)).toBe(48*3600000);
 expect(briefState({starts_at:start}).open).toBe(true);
 expect(briefState({starts_at:start,brief_locked_at:new Date().toISOString()}).open).toBe(false);
});
test('a directory submitted early counts today, never on its future planned date',()=>{
 const work=buildWork([{id:'submitted',status:'submitted',scheduled_for:'2026-11-04T16:36:00Z',updated_at:'2026-10-27T10:21:00Z'}]);
 const series=cumulativeSeries(work,'2026-10-26T12:27:00Z',Date.parse('2026-10-27T14:00:00Z'));
 expect(series).toHaveLength(2);expect(series[1].value).toBe(1);expect(work[0].done).toBe('2026-10-27T10:21:00Z');
});
test('approved but unpublished articles are not counted as delivered',()=>{
 const work=buildWork([],[{id:'approved-article',type:'editorial_article',category:'editorial',status:'approved',updated_at:'2026-10-28T08:00:00Z'}]);
 expect(work[0].phase).toBe('approved');expect(work[0].done).toBe(null);
});
test('a real submission and its scheduled slot for the same directory show once',()=>{
 const work=buildWork([
  {id:'slot',title:'Crunchbase',status:'scheduled',resource_snapshot:{name:'Crunchbase'}},
  {id:'real',title:'Directory placement',status:'submitted',proof_url:'https://www.crunchbase.com/firenum',updated_at:'2026-10-27T10:00:00Z'},
 ]);
 const dirs=work.filter((w)=>w.kind==='Directory');
 expect(dirs).toHaveLength(1);expect(dirs[0].phase).toBe('submitted');expect(dirs[0].title).toBe('Crunchbase');
});
test('30 reported directory submissions remain 30, including anonymous receipts and non-catalog directories',()=>{
 const rows=Array.from({length:30},(_,n)=>({id:`receipt-${n}`,title:n<19?`Actual directory ${n}`:'Directory placement',status:'submitted',resource_snapshot:{type:'directory'},completed_at:'2026-10-30T07:00:00Z'}));
 const work=buildWork(rows);
 expect(work.filter(w=>w.kind==='Directory' && w.done)).toHaveLength(30);
 expect(work.find(w=>w.id==='receipt-29')?.named).toBe(false);
});
test('a named submitted slot and a genuine receipt are one directory with its proof retained',()=>{
 const work=buildWork([
  {id:'planned-slot',title:'Crunchbase',status:'submitted',resource_snapshot:{name:'Crunchbase'},completed_at:'2026-10-30T07:00:00Z'},
  {id:'receipt',title:'Directory placement',status:'submitted',proof_url:'https://www.crunchbase.com/organization/firenum',completed_at:'2026-10-30T07:00:00Z'},
 ]);
 expect(work).toHaveLength(1);
 expect(work[0].url).toBe('https://www.crunchbase.com/organization/firenum');
 expect(work[0].phase).toBe('submitted');
});