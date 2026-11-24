import { REFERRAL_PAYOUT_MINIMUM_CENTS } from './referral-rules';

/** Deterministic, browser-only fixtures. None of these identifiers are database UUIDs. */
export const DEMO_WORKSPACE_ID = 'demo-workspace';
export const isDemoId = (id) => typeof id === 'string' && id.startsWith('demo-');
export function createDemoData(userId, now = Date.now(), imageUrl = '') {
  const date = (days) => new Date(now + days * 86400000).toISOString();
  const titles = ['A calmer way to manage your SaaS finances', 'How founders turn scattered numbers into clear decisions', 'Building a weekly reporting habit that lasts', 'The practical guide to sustainable SaaS growth', 'A simpler workflow for your next product launch', 'What to measure before scaling your team'];
  const specs = [['seo_article','editorial',18],['editorial_article','editorial',6],['linkedin_post','social',9],['x_post','social',9],['youtube_video','video',1],['campaign_visual','editorial',4]];
  let index = 0;
  const rows = specs.flatMap(([type,category,count]) => Array.from({length:count},(_,i) => {
    const n = index++;
    const status = n % 5 === 0 ? 'needs_review' : n % 5 === 1 ? 'draft' : n % 5 === 2 ? 'scheduled' : 'live';
    const title = type.endsWith('_post') ? `${type === 'x_post' ? 'X' : 'LinkedIn'} · ${titles[i % titles.length]}` : type === 'youtube_video' ? 'Northstar · founder product walkthrough' : type === 'campaign_visual' ? `Northstar · campaign visual ${i+1}` : `${titles[i % titles.length]}${i >= titles.length ? ` · Part ${Math.floor(i/titles.length)+1}` : ''}`;
    return {id:`demo-deliverable-${n}`,workspace_id:DEMO_WORKSPACE_ID,category,type,channel:type==='linkedin_post'?'linkedin':type==='x_post'?'x':'blog',title,description:'A practical, founder-focused story about turning complexity into a clear next step.',content:`## A clearer picture of your business\n\nNorthstar brings your key SaaS metrics into one focused view. **Less noise, more clarity.**\n\n> Good decisions start with a shared understanding.\n\n### Start with what matters\n\n- See your progress at a glance.\n- Keep your team aligned.\n- Make room for the next milestone.\n\nThis is illustrative campaign content for the demonstration.`,status,phase:status==='draft'?'drafting':null,version:1,approved_version:status==='live'?1:null,customer_visible:true,planned_at:date(-8+n%10),created_at:date(-9),updated_at:date(-2),published_at:status==='live'?date(-7+n%6):null,public_url:status==='live'?`/app/work?item=demo-deliverable-${n}`:null,image_url:imageUrl,metadata:{demo:true,editorial_notes:'Founder-led, practical and specific. No unsupported performance claims.'}};
  }));
  const directories = ['SaaS discovery','Founder directory','Product library','Startup showcase','Indie maker hub','Software collection'];
  const items = Array.from({length:30},(_,i) => ({id:`demo-placement-${i}`,title:`${directories[i%directories.length]} ${Math.floor(i/directories.length)+1}`,status:i<18?'delivered':i<24?'submitted':'in_progress',phase:i>=24?'checking_listing':null,scheduled_for:date(-8+i%10),created_at:date(-9),completed_at:i<18?date(-7+i%6):null,proof_url:i<18?'/app/work?filter=directories':null,resource_snapshot:{name:`${directories[i%directories.length]} ${Math.floor(i/directories.length)+1}`,type:'directory'},sort_order:i}));
  const order = {id:DEMO_WORKSPACE_ID,customer_id:userId,organization_id:'demo-organization',status:'paid',fulfillment_status:'active',payment_source:'demo',amount_paid_cents:0,currency:'usd',starts_at:date(-8),ends_at:date(2),purchased_at:date(-9),brief_locked_at:date(-7),products:{name:'Bundle',code:'bundle',default_duration_days:10},metadata:{demo:true,website:'https://northstar.example'}};
  const organization = {id:'demo-organization',name:'Northstar',domain:'',website_url:'https://northstar.example',selected_social_networks:['linkedin','x'],questionnaire_answers:{objective:'Build awareness with SaaS founders',audience:'Founders and small teams',targetMarket:'Global',logo_url:'/brand/usewok-mark.png'}};
  const activity = rows.slice(0,12).map((r,i)=>({id:`demo-activity-${i}`,deliverable_id:r.id,event_type:'work.phase',created_at:date(-i/8),metadata:{title:r.title,phase:r.status==='needs_review'?'ready_for_review':r.status==='live'?'live':'drafting'}}));
  const brief = {company_name:'Northstar',website:organization.website_url,product:'SaaS reporting for founders and small teams.',audience:'SaaS founders',positioning:'Clear metrics without complexity.',product_tags:['SaaS analytics','founder reporting'],competitors:['Spreadsheet workflows','Traditional dashboards'],campaign:{ambiance:'editorial',imagery:['photography'],tone:'Friendly',language:'English',benefits:'A shared view of progress',features:'Metrics, reports and team updates',topics:'Founder reporting, product growth',priority:'Search visibility',cadence_articles:2,cadence_posts:2}};
  const amounts = Array.from({length:18},(_,i)=>i%3===0?5970:i%3===1?4470:2670);
  const commissions = amounts.map((amount_cents,i)=>({id:`demo-commission-${i}`,amount_cents,status:i<6?'paid':i<12?'ready':'pending',created_at:date(-90+i*4),eligible_at:date(-30+i*4)}));
  const sum = (status) => commissions.filter(c=>c.status===status).reduce((s,c)=>s+c.amount_cents,0);
  const clicks_daily = Array.from({length:30},(_,i)=>({day:date(-29+i).slice(0,10),clicks:12+(i*17)%64}));
  const referral = {demo:true,joined:true,code:'demo-northstar',payout_minimum_cents:REFERRAL_PAYOUT_MINIMUM_CENTS,clicks_daily,clicks_30d:clicks_daily.reduce((s,d)=>s+d.clicks,0),clicks_total:4286,signups:128,customers:18,earned_cents:amounts.reduce((s,v)=>s+v,0),pending_cents:sum('pending'),ready_cents:sum('ready'),paid_cents:sum('paid'),commissions,payout_method:'wise',payout_summary:'Wise account · demonstration',payouts:[{id:'demo-payout-1',amount_cents:sum('paid'),status:'paid',requested_at:date(-12)}]};
  return {order,items,rows,organization,activity,brief,referral,post_history:demoPostHistory(now)};
}

/** Demonstration-only publishing history: post timestamps over the last 400 days (0–4 a day, deterministic). */
export function demoPostHistory(now = Date.now(), days = 400) {
  const out = [];
  for (let d = days - 1; d >= 0; d--) {
    const h = Math.imul(d + 17, 2654435761) >>> 0;
    const n = (h % 4) + (d < 30 && (h >>> 3) % 2 ? 1 : 0); // 0..4, slightly busier lately
    for (let k = 0; k < n; k++) {
      const t = now - d * 86400000 - (k * 3 + 2) * 3600000;
      if (t <= now) out.push(new Date(t).toISOString());
    }
  }
  return out;
}
export function reviewDemoDeliverable(rows,id,decision) {
  if (!isDemoId(id) || !['approve','request_changes'].includes(decision)) return rows;
  return rows.map(row=>row.id===id?{...row,status:decision==='approve'?'approved':'changes_requested',approved_version:decision==='approve'?row.version:null}:row);
}

export function requestDemoPayout(referral, now = Date.now()) {
  if (referral?.demo !== true || !Number.isInteger(referral.ready_cents) || referral.ready_cents < REFERRAL_PAYOUT_MINIMUM_CENTS || referral.payouts.some(p => p.status === 'requested')) return referral;
  return { ...referral, ready_cents:0, payouts:[{id:'demo-payout-request',amount_cents:referral.ready_cents,status:'requested',requested_at:new Date(now).toISOString()},...referral.payouts] };
}