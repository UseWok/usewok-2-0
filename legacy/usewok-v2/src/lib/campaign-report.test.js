import { test, expect } from 'bun:test';
import { completionReport } from '../../supabase/functions/_shared/campaign-report.js';
const article = { type:'seo_article', status:'published', public_url:'https://example.com/article' };
const directory = { status:'submitted', completed_at:'2026-10-31T10:00:00Z', proof_note:'Submission receipt 123', resource_snapshot:{feature_type:'directory'} };
const rules = [{feature_type:'seo_article',quantity:2},{feature_type:'directory',quantity:1}];
test('an ended campaign with partial delivery cannot claim completion',()=>expect(completionReport({deliverables:[article],items:[directory],rules})).toBeNull());
test('a complete report counts actual delivered work and submission evidence',()=>expect(completionReport({deliverables:[article,article],items:[directory],rules})).toEqual({articles:2,posts:0,directories:1,other:0}));
test('unknown quantities or failed reads never send a completion report',()=>{
 expect(completionReport({deliverables:[article],rules:[]})).toBeNull();
 expect(completionReport({deliverables:[article,article],items:[directory],rules,failed:true})).toBeNull();
});
test('drafts and placements without evidence block completion',()=>{
 expect(completionReport({deliverables:[article,{...article,status:'needs_review'}],items:[directory],rules})).toBeNull();
 expect(completionReport({deliverables:[article,article],items:[{...directory,proof_note:''}],rules})).toBeNull();
});
test('backlinks are never counted as directory submissions',()=>expect(completionReport({deliverables:[{...article,type:'backlink'}],rules:[{feature_type:'backlink',quantity:1}]})).toEqual({articles:0,posts:0,directories:0,other:1}));
test('multiple purchased rules of the same type require their combined quantity',()=>expect(completionReport({deliverables:[article],rules:[{feature_type:'seo_article',quantity:1},{feature_type:'seo_article',quantity:1}]})).toBeNull());