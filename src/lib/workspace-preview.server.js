import {AI_BOTS} from '@/lib/ai-bots.server';
import {LEVELS} from '@/lib/readiness-checks.server';
import {sampleStrategy} from '@/lib/strategist.server';
import {auditOf,citationBreakdown} from '@/lib/home-cards.server';
export const isPreview=(request,user)=>user.role==='admin'&&request.headers.get('x-usewok-preview')==='1';
export const demoProfile={answers:{site:'example.com',brand:'Example'}};
export function sampleAudits(){
 const checks=LEVELS.flatMap(l=>[...l.scored,...l.optional].map((key,i)=>({key,lvl:l.n,scored:l.scored.includes(key),st:l.n===4&&i===0?'fail':i===3?'partial':'pass',reach:'Homepage'})));
 const crawl=AI_BOTS.map((b,i)=>({...b,status:i<45?'allowed':i<50?'partial':'blocked',global:true,group:'*',rules:[]}));
 return [92,90,89,84,85,79,74,76,72,67].map((health,i)=>{
  const checked_at=new Date(Date.now()-i*86400000).toISOString();
  return {id:`sample-audit-${i}`,domain:'example.com',status:'ok',checked_at,duration_ms:2800,health,ai_health:health-2,pages_found:42,pages_crawled:36,pages_blocked_ai:2,errors:1,warnings:3,notices:4,issues:[],pages:[],bots:[],crawl,readiness:{level:3,progress:0.75,checks},facts:{https:true,robots:true,sitemap:42,llms:true,home_ms:215},rivals_at:checked_at,rivals:['semrush.com','ahrefs.com','hubspot.com'].map((domain,j)=>({domain,level:3-j,checks}))};
 });
}
export function sampleAuditPayload(part){
 const audits=sampleAudits(),audit=audits[0];
 if(part==='rivals')return {rivals:audit.rivals};
 return {audit,changes:[],previous:audits[1],history:audits.reverse().map(a=>({at:a.checked_at,health:a.health,ai:a.ai_health,level:a.readiness.level})),next_at:new Date(Date.now()+86400000).toISOString()};
}
export async function sampleCards(ws){
 const audits=sampleAudits(),strategy=await sampleStrategy(ws,new URLSearchParams(),audits);
 const recent=strategy.sources.filter(s=>Date.parse(s.scanned_at)>=Date.now()-30*86400000);
 return {...citationBreakdown(recent),demo:true,audit:auditOf(audits[0])};
}