import { describe, expect, it } from 'vitest';
import { accessDestination, explicitLanguage, firstIncompleteStep } from '@/lib/access-policy';
describe('Mandatory onboarding and release restriction', () => {
  it('resumes incomplete questionnaire on step 2', () => { expect(accessDestination({ admin: false, comingSoon: false, completed: false, step: 2 })).toBe('/onboarding#2'); });
  it('resumes the pack step', () => { expect(accessDestination({ admin: false, comingSoon: false, completed: false, step: 4 })).toBe('/onboarding-plan'); });
  it('resumes the final step', () => { expect(accessDestination({ admin: false, comingSoon: false, completed: false, step: 5 })).toBe('/onboarding-ready'); });
  it('opens completed customer accounts when Coming Soon is off', () => { expect(accessDestination({ admin: false, comingSoon: false, completed: true, step: 5 })).toBeNull(); });
  it('preserves the separate Coming Soon gate before onboarding', () => { expect(accessDestination({ admin: false, comingSoon: true, completed: false, step: 0 })).toBe('/coming-soon'); });
  it('does not let administrators skip incomplete onboarding', () => { expect(accessDestination({ admin: true, comingSoon: true, completed: false, step: 1 })).toBe('/onboarding#1'); });
  it('allows a completed administrator despite the customer restriction', () => { expect(accessDestination({ admin: true, comingSoon: true, completed: true, step: 5 })).toBe(null); });
  it('rejects questionnaire completion without answers', () => { expect(firstIncompleteStep({ done: 1 })).toBe(0); });
  it('requires the team answers', () => { expect(firstIncompleteStep({ name: 'Test', look: ['SEO'], biz: 'SaaS', brand: 'Test', site: 'example.com' })).toBe(3); });
});
describe('Explicit language', () => {
  it('defaults a first visit to English', () => { expect(explicitLanguage(undefined)).toBe('en'); });
  it('persists an explicit supported selection', () => { expect(explicitLanguage('nl')).toBe('nl'); });
  it('does not interpret country/browser tags as a selection', () => { expect(explicitLanguage('fr-FR')).toBe('en'); });
});