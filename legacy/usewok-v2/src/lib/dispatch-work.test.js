import {expect,test} from 'bun:test';
import {dispatchWork} from '../../supabase/functions/_shared/dispatch-work.js';
test('internal resume returns while a slow receiver continues in the hosted job',async()=>{
  let finish;const work=new Promise(resolve=>{finish=resolve;});let retained;
  expect(await dispatchWork(work,{waitUntil:value=>{retained=value;}})).toEqual({queued:true});
  expect(retained).toBe(work);finish();await retained;
});
test('the non-hosted path waits rather than losing the job',async()=>{
  let complete=false;expect(await dispatchWork(Promise.resolve().then(()=>{complete=true;}),null)).toEqual({queued:false});expect(complete).toBe(true);
});