import { supabase } from '@/integrations/supabase/client';
const FIELDS='id,slug,name,website_url,domain,tagline,description,category,logo_url,image_url,published_at,updated_at,details,tier,verified,backlinks,extra_links';
export async function fetchDirectory(slug) {
  let query=supabase.from('client_directory_listings').select(FIELDS).eq('status','published').lte('published_at',new Date().toISOString()).order('published_at',{ascending:false});
  if(slug)query=query.eq('slug',slug);
  const {data,error}=await query.limit(1000);
  if(error)throw error;
  return slug?data?.[0]||null:data||[];
}