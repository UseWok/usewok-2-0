import { createFileRoute } from '@tanstack/react-router';
import { publicConfig } from '@/v2/admin-preview/public-config.mjs';
import { initialDraft } from '@/v2/admin-preview/draft-model.mjs';
import { DEFAULT_PLANS } from '@/v2/lib/promo-kinds';

function scriptFor(config: unknown): string {
  const literal = JSON.stringify(config)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `(function(){var k="uw.v2.site-config.snapshot",c=${literal};try{sessionStorage.setItem(k,JSON.stringify({config:c}));}catch(e){}if(c.promo&&Date.parse(c.promo.ends_at)<=Date.now())c.promo=null;window.ttConfig=c;})();`;
}

// Public, read-only projection of the admin configuration. Private draft fields and promo codes
// never leave the server; saving in the admin is visible here immediately.
export const Route = createFileRoute('/uw-site-config.js')({
  server: {
    handlers: {
      GET: async () => {
        let config = publicConfig(initialDraft(DEFAULT_PLANS));
        try {
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          const { data, error } = await supabaseAdmin
            .from('usewok_v2_admin_draft')
            .select('payload')
            .eq('id', 1)
            .single();
          if (error) throw error;
          config = publicConfig(data.payload);
        } catch (error) {
          console.error('site config', error instanceof Error ? error.message : 'unavailable');
        }
        return new Response(scriptFor(config), {
          headers: {
            'content-type': 'application/javascript; charset=utf-8',
            'cache-control': 'no-store',
          },
        });
      },
    },
  },
});
