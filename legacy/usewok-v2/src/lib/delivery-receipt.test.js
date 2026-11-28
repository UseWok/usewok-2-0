import {expect,test} from 'bun:test';
import {canonicalRequest,receiptReplay,reportedDestinations} from '../../supabase/functions/_shared/delivery-receipt.js';
test('lost-response retries return their saved result without updating the current article',()=>{
 const receipt={request_hash:'hash',result:{success:true,deliverable_id:'article',workspace_updated:true}};
 expect(receiptReplay(receipt,'hash')).toEqual({success:true,deliverable_id:'article',workspace_updated:false,duplicate:true});
 expect(receiptReplay(receipt,'different')).toMatchObject({success:false,http_status:409});
});
test('retry hashes ignore object key order but distinguish changed content and operation',()=>{
 expect(canonicalRequest({op:'update',body:{content:'A',status:'preparing'}})).toBe(canonicalRequest({body:{status:'preparing',content:'A'},op:'update'}));
 expect(canonicalRequest({op:'update',content:'A'})).not.toBe(canonicalRequest({op:'publish',content:'A'}));
 expect(canonicalRequest({content:'A'})).not.toBe(canonicalRequest({content:'B'}));
});
test('Publishing Control reports add X to LinkedIn without losing or duplicating existing destinations',()=>{
 const linkedin={platform:'linkedin',url:'https://www.linkedin.com/posts/1'},x={platform:'x',url:'https://x.com/user/status/1'};
 expect(reportedDestinations([linkedin],[linkedin,x])).toEqual([linkedin,x]);
 expect(reportedDestinations([linkedin,x],[linkedin])).toEqual([linkedin,x]);
});