import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  appBaseUrl,
  // Usage tracking only works with a configured app id; without one it would
  // fire failing requests in the background on every page load.
  analytics: { enabled: Boolean(appId) }
});
