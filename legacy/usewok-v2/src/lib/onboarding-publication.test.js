import {test,expect} from 'bun:test';
import {seedPublication} from './onboarding-publication.js';
for (const [value,angle] of [['Competitor comparisons','Comparisons'],['Product use-case walkthroughs','Product-led stories'],['Category roundups & reviews','Category roundups & reviews']]) {
 test(`pre-signup ${value} fills the saved campaign`,()=>{
  const result=seedPublication({publish_first:value});
  expect(result.campaign_brief.campaign.first_publication).toBe(value);
  expect(result.campaign_brief.campaign.angles).toEqual([angle]);
 });
}
test('saved campaign choices are never overwritten by onboarding',()=>{
 expect(seedPublication({publish_first:'Competitor comparisons',campaign_brief:{campaign:{angles:['How-to guides'],tone:'Friendly'}}}).campaign_brief.campaign.angles).toEqual(['How-to guides']);
});