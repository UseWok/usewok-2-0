import {test,expect} from 'bun:test';
import {freeWorkspaceRequested,requestedWorkspace,preferredWorkspace} from './workspace-target.js';
test('explicit free workspace never falls back to another paid workspace entitlement',()=>{
 const paid='aca8c6ae-e8b8-41a4-9eea-f7532cf281cd';
 expect(freeWorkspaceRequested('?workspace=free',paid)).toBe(true);
 expect(freeWorkspaceRequested('', 'free')).toBe(true);
 expect(freeWorkspaceRequested(`?workspace=${paid}`,'free')).toBe(false);
 expect(requestedWorkspace(`?workspace=${paid}`,'free')).toBe(paid);
});
test('server remembered workspace wins over stale browser selection while explicit links win',()=>{
 const last='aca8c6ae-e8b8-41a4-9eea-f7532cf281cd',stale='d11be99c-8454-4d08-9621-b59609e4afd8';
 expect(preferredWorkspace('',last,stale)).toBe(last);
 expect(preferredWorkspace(`?workspace=${stale}`,last,last)).toBe(stale);
 expect(preferredWorkspace('',null,stale)).toBe(stale);
});