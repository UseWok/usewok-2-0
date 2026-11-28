import {test,expect} from "bun:test";
import {approvedAddonRefunds} from "../../supabase/functions/_shared/datafast-claim.js";
test("only the exact historical DataFast partial refund preserves production",()=>{const r={amount:1900,status:"succeeded",metadata:{addon:"datafast",order_id:"one"}};expect(approvedAddonRefunds([r],"one",1900)).toBe(true);expect(approvedAddonRefunds([{...r,amount:2000}],"one",1900)).toBe(false);expect(approvedAddonRefunds([r],"two",1900)).toBe(false);});
test("two refund receipts never authorize campaign continuation",()=>{const r={amount:1900,status:"succeeded",metadata:{addon:"datafast",order_id:"one"}};expect(approvedAddonRefunds([r,r],"one",1900)).toBe(false);});
test("a pending or failed refund never preserves production",()=>{const r={amount:1900,status:"pending",metadata:{addon:"datafast",order_id:"one"}};expect(approvedAddonRefunds([r],"one",1900)).toBe(false);});
