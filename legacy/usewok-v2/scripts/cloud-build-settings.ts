import { loadEnv } from 'vite';

// Public connection values only; RLS still controls which rows builds can read.
export const CLOUD_FALLBACK = {
  VITE_SUPABASE_URL: 'https://insnzavveznkcwyzluvg.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_1KZg-tFDsceH5L6fWkEnfA_GLkyY39M',
  VITE_SUPABASE_PROJECT_ID: 'insnzavveznkcwyzluvg',
};

export type CloudBuildSettings = typeof CLOUD_FALLBACK;

const LIVE_PROJECT_HOST = 'insnzavveznkcwyzluvg.supabase.co';

export function resolveCloudBuildSettings(
  env: Record<string, string | undefined> = loadEnv(
    process.env.NODE_ENV || 'production', process.cwd(), 'VITE_',
  ),
): CloudBuildSettings {
  const importMode = env.USEWOK_IMPORT === '1' || process.env.USEWOK_IMPORT === '1';
  const resolved = {
    VITE_SUPABASE_URL: env.VITE_SUPABASE_URL || '',
    VITE_SUPABASE_PUBLISHABLE_KEY: env.VITE_SUPABASE_PUBLISHABLE_KEY || '',
    VITE_SUPABASE_PROJECT_ID: env.VITE_SUPABASE_PROJECT_ID || '',
  } as CloudBuildSettings;
  const host = (() => {
    try { return resolved.VITE_SUPABASE_URL ? new URL(resolved.VITE_SUPABASE_URL).hostname : ''; }
    catch { return 'invalid'; }
  })();
  if (host === LIVE_PROJECT_HOST || host === 'invalid') {
    throw new Error(`Configuration refuses the live backend (${resolved.VITE_SUPABASE_URL || 'invalid URL'})`);
  }
  if (importMode) {
    for (const [key, value] of Object.entries(resolved)) {
      if (!value) throw new Error(`Isolated import configuration is missing ${key}`);
    }
  }
  return resolved;
}