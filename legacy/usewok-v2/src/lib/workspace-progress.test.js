import {expect,test} from 'bun:test';
import {campaignProductionStage,verifiedWorkspaceProgress} from './workspace-progress.js';
test('completed Firenum remains completed regardless of questionnaire dates',()=>{
  expect(campaignProductionStage({fulfillment_status:'completed'},false)).toBe('completed');
  expect(campaignProductionStage({fulfillment_status:'active'},false)).toBe('in_production');
});
test('header and Work count submitted directories consistently',()=>{
  expect(verifiedWorkspaceProgress([{id:'1',status:'submitted',resource_snapshot:{}},{id:'2',status:'scheduled',resource_snapshot:{}}],[])).toEqual({total:2,done:1,percent:50});
});
test('header never counts a duplicate slot or a review waiting for approval',()=>{
  expect(verifiedWorkspaceProgress([{id:'1',status:'delivered',resource_snapshot:{}}],[{id:'1',status:'published',type:'seo_article'},{id:'2',status:'needs_review',type:'linkedin_post'}])).toEqual({total:2,done:1,percent:50});
});