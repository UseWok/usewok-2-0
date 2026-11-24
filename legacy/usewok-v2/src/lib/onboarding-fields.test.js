import { expect, test } from 'bun:test';
import { competitorOptions, validOnboardingMarket, onboardingRegion, mergeBrandMetadata, completedOnboardingAnswers, toggleCompetitor, chosenCompetitors } from './onboarding-fields';

test('a manually selected competitor comes first', () => {
  expect(competitorOptions([{domain:'suggested.com'}], {domain:'chosen.com'})).toEqual([{domain:'chosen.com'},{domain:'suggested.com'}]);
});
test('Other region needs a precision and retains the actual value', () => {
  const base = {market:'OTHER', competitor:{domain:'example.com'}};
  expect(validOnboardingMarket(base)).toBe(false);
  expect(validOnboardingMarket({...base,customRegion:'Japan'})).toBe(true);
  expect(onboardingRegion({...base,customRegion:' Japan '},()=> 'Other region')).toBe('Japan');
});
test('late metadata cannot replace the edited name, description or author', () => {
  expect(mergeBrandMetadata({brandName:'My title',description:'My description',author:'Antoine'}, {name:'Fetched name',description:'Fetched description'}, true)).toMatchObject({brandName:'My title',description:'My description',author:'Antoine'});
});
test('changing to one active competitor archives historical competitors without deleting them', () => {
  const old=[{domain:'first.com'},{domain:'second.com'},{domain:'third.com'}];
  const saved=completedOnboardingAnswers({competitors:old,competitor:{domain:'new.com'}},'Japan');
  expect(saved.competitors).toEqual([{domain:'new.com'}]);expect(saved.previousCompetitors).toEqual(old);
});test('questionnaire offers three suggestions and keeps up to three choices', () => {
  const list=[{domain:'a.com'},{domain:'b.com'},{domain:'c.com'},{domain:'d.com'}];
  expect(competitorOptions(list).map((c)=>c.domain)).toEqual(['a.com','b.com','c.com']);
  let a={};
  for (const c of list) a=toggleCompetitor(a,c);
  expect(chosenCompetitors(a).map((c)=>c.domain)).toEqual(['a.com','b.com','c.com']);
  expect(a.competitor.domain).toBe('a.com');
  expect(completedOnboardingAnswers(a,'France').competitors.length).toBe(3);
});
