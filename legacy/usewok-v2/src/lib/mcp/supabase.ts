import {createClient} from '@supabase/supabase-js';
import type {AuthContext} from '@lovable.dev/mcp-js';
type RuntimeGlobals=typeof globalThis & {Deno?:{env?:{get?:(name:string)=>string|undefined}};process?:{env?:Record<string,string|undefined>}};
function env(name:string){const runtime=globalThis as RuntimeGlobals;return runtime.Deno?.env?.get?.(name)??runtime.process?.env?.[name];}
export function runtimeUrl(){const url=env('SUPABASE_URL')||env('VITE_SUPABASE_URL');if(!url)throw new Error('Account service is unavailable.');return url;}
function publishableKey(){
 for(const name of ['SUPABASE_PUBLISHABLE_KEY','VITE_SUPABASE_PUBLISHABLE_KEY']){const value=env(name)?.trim();if(value)return value;}
 const set=env('SUPABASE_PUBLISHABLE_KEYS');if(set){try{const parsed:unknown=JSON.parse(set);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)){const keys=parsed as Record<string,unknown>;const value=[keys.default,...Object.values(keys)].find((v):v is string=>typeof v==='string'&&v.startsWith('sb_publishable_'));if(value)return value;}}catch{}}
 const legacy=env('SUPABASE_ANON_KEY')||env('VITE_SUPABASE_ANON_KEY');if(legacy)return legacy;throw new Error('Account service is unavailable.');
}
export function supabaseForUser(ctx:AuthContext){const token=ctx.getToken();if(!token)throw new Error('Verified OAuth access required.');return createClient(runtimeUrl(),publishableKey(),{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}});}
