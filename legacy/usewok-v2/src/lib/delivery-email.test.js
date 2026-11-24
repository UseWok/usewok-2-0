import {test,expect} from "bun:test";
import {sendRecordedDelivery} from "../../supabase/functions/_shared/delivery-email.js";
test("a delivery save failure never sends a client email",async()=>{
 let sends=0;await expect(sendRecordedDelivery({prepare:async()=>{throw new Error("save failed");},send:async()=>{sends++;return{sent:true};},confirm:async()=>{}})).rejects.toThrow("save failed");expect(sends).toBe(0);
});
test("suppressed email never records a completed send",async()=>{
 let confirms=0;const result=await sendRecordedDelivery({prepare:async()=>{},send:async()=>({sent:false}),confirm:async()=>{confirms++;}});expect(result.sent).toBe(false);expect(confirms).toBe(0);
});
test("confirmation failure stays retryable with the same logical send",async()=>{
 const provider=new Set();let confirmed=0;const deps={prepare:async()=>{},send:async()=>{provider.add("same-delivery");return{sent:true};},confirm:async()=>{if(confirmed++===0)throw new Error("receipt failed");}};
 await expect(sendRecordedDelivery(deps)).rejects.toThrow("receipt failed");await sendRecordedDelivery(deps);expect(provider.size).toBe(1);expect(confirmed).toBe(2);
});