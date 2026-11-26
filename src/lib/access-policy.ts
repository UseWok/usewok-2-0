// Deliberately independent from the owner's Coming Soon switch.
// Opening the customer workspace requires a separate, explicit authorization.
export const CUSTOMER_WORKSPACE_RELEASED = false;
export const LANGUAGES = ['en', 'fr', 'es', 'de', 'it', 'pt', 'nl', 'zh'] as const;
export function explicitLanguage(value: unknown): string {
  return typeof value === 'string' && LANGUAGES.some((l) => l === value) ? value : 'en';
}
export function accessDestination(input: { admin: boolean; comingSoon: boolean; completed: boolean; step: number; workspace?: boolean }): string | null {
  if (!input.admin && input.comingSoon) return '/coming-soon';
  if (!input.completed) return input.step >= 5 ? '/onboarding-ready' : input.step >= 4 ? '/onboarding-plan' : `/onboarding#${Math.max(0, input.step)}`;
  if (!input.admin && !CUSTOMER_WORKSPACE_RELEASED && input.workspace !== false) return '/coming-soon';
  return null;
}
export function firstIncompleteStep(a: Record<string, unknown>): number {
  if (typeof a['name'] !== 'string' || !a['name'].trim()) return 0;
  if (!Array.isArray(a['look']) || !a['look'].length) return 1;
  if (typeof a['biz'] !== 'string' || !a['biz'] || typeof a['brand'] !== 'string' || !a['brand'].trim() || typeof a['site'] !== 'string' || !/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(a['site'])) return 2;
  if (a['biz'] === 'Marketing agency' && (!Array.isArray(a['sub']) || !a['sub'].length)) return 2;
  if (typeof a['team'] !== 'string' || !a['team'] || typeof a['role'] !== 'string' || !a['role']) return 3;
  return 4;
}