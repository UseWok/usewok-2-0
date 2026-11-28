import {expect,test} from 'bun:test';
import postgres from 'postgres';

// Rollback-only fixtures: no account, paid activation, email or lasting order is created.
test.skipIf(!process.env.SUPABASE_DB_URL)('custom invitation allocations preserve exact quantities, zero and unspecified defaults',async()=>{
 const sql=postgres(process.env.SUPABASE_DB_URL,{max:1,connect_timeout:10});
 const rolledBack=new Error('rollback-only fixture');
 try{
  await sql.begin(async tx=>{
   const [pack]=await tx`select p.id product_id,r.id revision_id from public.products p join public.product_revisions r on r.product_id=p.id where p.stripe_price_id='growth_once' and r.active order by r.revision_number desc limit 1`;
   expect(Boolean(pack)).toBe(true);
   if(!pack)throw new Error('Growth revision missing');
   const [admin]=await tx`select user_id from public.user_roles where role='admin' limit 1`;
   if(!admin)throw new Error('Existing staff actor required');
   const [invitation]=await tx`insert into public.workspace_invitation_codes(code,code_hash,startup_name,pack_code,environment,status,created_by,custom_quantities) values(${crypto.randomUUID()},${crypto.randomUUID()},'Rollback-only quantity fixture','growth','sandbox','revoked',${admin.user_id},${tx.json({seo_article:12,x_post:6,directory:4,youtube_video:0})}) returning id`;
   const [order]=await tx`insert into public.orders(product_id,product_revision_id,status,environment,payment_source,metadata) values(${pack.product_id},${pack.revision_id},'paid','sandbox','complimentary',${tx.json({invitation_id:invitation.id})}) returning id`;
   const rules=await tx`select feature_type,quantity from public.order_custom_rules where order_id=${order.id}`;
   const quantities=Object.fromEntries(rules.map(r=>[r.feature_type,r.quantity]));
   expect(quantities.seo_article).toBe(12);
   expect(quantities.x_post).toBe(6);
   expect(quantities.directory).toBe(4);
   expect(quantities.youtube_video).toBe(0);
   const defaults=await tx`select feature_type,sum(quantity)::int quantity from public.product_resource_rules where product_revision_id=${pack.revision_id} and active and feature_type not in('seo_article','x_post','directory','youtube_video') group by feature_type`;
   expect(defaults.length).toBeGreaterThan(0);
   for(const row of defaults)expect(quantities[row.feature_type]).toBe(row.quantity);
   const [series]=await tx`select count(*)::int quantity from generate_series(1,0)`;
   expect(series.quantity).toBe(0);
   throw rolledBack;
  });
 }catch(error){if(error!==rolledBack)throw error;}
 finally{await sql.end();}
});