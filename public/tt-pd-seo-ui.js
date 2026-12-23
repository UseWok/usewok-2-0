(function(){
// Explorer › prompt › Technical SEO: shared pieces (levels, check names, icons, badges, logos) for tt-pd-seo-*.js.
if(window.ttRd)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S14(p,cls){return '<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 14 14" width=16 height=16 fill=none aria-hidden=true'+(cls?' class="'+cls+'"':'')+'>'+p+'</svg>';}
var ST='stroke=currentColor stroke-width=1.16375 stroke-linecap=round stroke-linejoin=round';
var I={
  pass:S14('<path fill-rule=evenodd clip-rule=evenodd d="M7 1.17a5.83 5.83 0 1 0 0 11.66A5.83 5.83 0 0 0 7 1.17Zm2.2 4.74a.58.58 0 0 0-.9-.74L6.08 7.88l-.71-.71a.58.58 0 1 0-.83.83l1.17 1.16a.58.58 0 0 0 .86-.04L9.2 5.9Z" fill=currentColor />','tt-rd-ic is-ok'),
  miss:S14('<path fill-rule=evenodd clip-rule=evenodd d="M1.17 7a5.83 5.83 0 1 1 11.66 0A5.83 5.83 0 0 1 1.17 7Zm4.5-2.16a.58.58 0 0 0-.83.82L6.18 7 4.84 8.34a.58.58 0 1 0 .83.82L7 7.82l1.34 1.34a.58.58 0 1 0 .82-.82L7.82 7l1.34-1.34a.58.58 0 1 0-.82-.82L7 6.18 5.66 4.84Z" fill=currentColor />','tt-rd-ic is-bad'),
  part:S14('<circle cx=7 cy=7 r=5.25 stroke=currentColor stroke-width=1.4 /><path d="M7 1.75a5.25 5.25 0 0 1 0 10.5z" fill=currentColor />','tt-rd-ic is-warn'),
  chev:S14('<path d="M5.54 10.5 9.04 7l-3.5-3.5" '+ST+'/>','tt-rd-cv'),
  down:S14('<path d="M3.5 5.25 7 8.75l3.5-3.5" '+ST+'/>','tt-rd-dn'),
  check:'<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 14 14" width=12 height=12 fill=none aria-hidden=true><path d="M4.08 7.58 5.83 9.33l4.09-4.66" '+ST+'/></svg>',
  info:S14('<circle cx=7 cy=7 r=5.25 '+ST+'/><path d="M7 6.42V9.3M7 4.6v.05" '+ST+'/>','tt-rd-inf'),
  sort:S14('<path d="M4.67 5.25 7 2.92l2.33 2.33M4.67 8.75 7 11.08l2.33-2.33" '+ST+'/>','tt-rd-so'),
  filter:S14('<path d="M2.33 3.5h9.34M4.08 7h5.84M5.83 10.5h2.34" '+ST+'/>'),
  pulse:'<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M1.75 9h3l1.75-4.5 3.5 9L11.75 9h4.5"/></svg>',
  globe:S14('<circle cx=7 cy=7 r=5.25 '+ST+'/><path d="M1.75 7h10.5M7 1.75c1.4 1.5 2.1 3.25 2.1 5.25S8.4 10.75 7 12.25C5.6 10.75 4.9 9 4.9 7S5.6 3.25 7 1.75Z" '+ST+'/>')
};
I.na=S14('<circle cx=7 cy=7 r=5.25 '+ST+'/><path d="M4.67 7h4.66" '+ST+'/>','tt-rd-ic is-na');
I.off='<span class="tt-rd-ic is-off" aria-hidden=true><i></i></span>';
var LEVELS=[
  {n:1,name:'Reachable',lead:'Agents can reach your site.',scored:['robots_valid','agents_open'],optional:['content_signals','aipref','wba','bots_through']},
  {n:2,name:'Findable',lead:'Agents can discover every page worth citing.',scored:['sitemap_valid','real_404','nav_nojs','indexable'],optional:['link_headers','llms','sitemap_dates','soft404','canonical']},
  {n:3,name:'Readable',lead:'Agents can read and understand every page they cite.',scored:['org_identity','jsonld_parses','render_nojs'],optional:['article_dates','markdown','llms_full','snippets','main_landmark','headings','titles','lang','meta_desc','og','alt','link_text','page_type','brand_linked']},
  {n:4,name:'Operable',lead:'Agents can sign in to your app and call it.',note:'For apps and APIs that agents sign in to or call',scored:[],optional:['api_catalog','mcp_card','a2a_card','skills','auth_md','ard','webmcp','oauth_discovery','oauth_resource']},
  {n:5,name:'Transactable',lead:'Agents can buy from you on a person\u2019s behalf.',note:'For sites that sell, including software plans',scored:[],optional:['ucp']}];
// [name, what is read, agent that takes it on]
var C={robots_valid:['robots.txt is valid','robots.txt answers as a plain text file with readable rules.','techseo'],
  agents_open:['AI agents aren\u2019t blocked','No assistant or AI search crawler is closed out of the whole site.','visibility'],
  content_signals:['Content Signals','robots.txt declares a Content-Signal line (search, ai-input, ai-train).','visibility'],
  aipref:['AIPREF Content-Usage','robots.txt or the pages declare a Content-Usage preference.','visibility'],
  wba:['Web Bot Auth keys','A signature directory is published under /.well-known/.','techseo'],
  bots_through:['AI bot requests get through','The server answers GPTBot, ClaudeBot and PerplexityBot like a browser.','techseo'],
  sitemap_valid:['Sitemap is declared and valid','robots.txt points to an XML sitemap that lists this site\u2019s addresses.','techseo'],
  real_404:['Missing pages return 404','An address that does not exist answers 404, not a page.','techseo'],
  nav_nojs:['Navigation works without JavaScript','The home page links to other pages in its raw HTML.','techseo'],
  indexable:['Pages allow indexing','No crawled page carries a noindex rule.','techseo'],
  link_headers:['Agent-useful Link headers','The home page sends Link headers that point agents to machine-readable files.','techseo'],
  llms:['llms.txt','An llms.txt file is published at the root of the site.','visibility'],
  sitemap_dates:['Sitemap dates are real','The sitemap carries last-modified dates that differ from page to page.','techseo'],
  soft404:['Pages aren\u2019t soft 404s','No page answers 200 with a \u201cnot found\u201d title.','techseo'],
  canonical:['One canonical URL','Every page declares itself as its canonical address.','techseo'],
  org_identity:['Organization identity','Each page carries or points to the organization in its structured data.','techseo'],
  jsonld_parses:['JSON-LD parses','Each page carries JSON-LD that parses without error.','techseo'],
  render_nojs:['Content renders without JavaScript','Each page shows its text in the HTML the server sends.','techseo'],
  article_dates:['Articles carry dates','Articles declare their publication date.','writer'],
  markdown:['Markdown on request','The home page answers in Markdown when an agent asks for it.','techseo'],
  llms_full:['llms-full.txt','An llms-full.txt file is published at the root of the site.','visibility'],
  snippets:['Pages allow snippets','No page forbids snippets (nosnippet, max-snippet:0).','techseo'],
  main_landmark:['Content sits in a main landmark','Each page wraps its content in a main element.','techseo'],
  headings:['Heading hierarchy','Each page has one H1 and no skipped heading level.','writer'],
  titles:['Pages have a title','Each page has a title.','writer'],
  lang:['Language is declared','Each page declares its language.','techseo'],
  meta_desc:['Meta description','Each page has a meta description.','writer'],
  og:['Open Graph','Each page declares an Open Graph title.','techseo'],
  alt:['Images have alt text','Every image carries an alt text.','writer'],
  link_text:['Links say where they go','No link reads \u201cclick here\u201d, \u201cread more\u201d or nothing at all.','writer'],
  page_type:['Page type is declared','Each page declares its type in its structured data.','techseo'],
  brand_linked:['Brand entity is linked','The organization lists its official profiles (sameAs).','visibility'],
  api_catalog:['API catalog','An API catalog is published under /.well-known/api-catalog.','techseo'],
  mcp_card:['MCP server card','An MCP server card is published under /.well-known/.','techseo'],
  a2a_card:['A2A agent card','An A2A agent card is published under /.well-known/.','techseo'],
  skills:['Agent skills index','Not checked yet.','techseo'],auth_md:['auth.md','An auth.md file tells agents how to sign in.','techseo'],
  ard:['ARD capability manifest','Not checked yet.','techseo'],webmcp:['WebMCP tools','The pages register tools agents can call in the browser.','techseo'],
  oauth_discovery:['OAuth discovery','OAuth server metadata is published under /.well-known/.','techseo'],
  oauth_resource:['OAuth protected resource','Protected resource metadata is published under /.well-known/.','techseo'],
  ucp:['Universal Commerce Protocol','A UCP profile is published under /.well-known/ucp.','techseo']};
var AG={techseo:'Technical SEO',visibility:'AI Visibility',writer:'Writer'};
var PAL=['#a594ff','#0ea5e9','#f97316','#10b981','#ef4444','#eab308','#ec4899','#14b8a6','#6366f1','#84cc16','#f43f5e','#06b6d4','#a855f7','#22c55e','#f59e0b'];
var ME='#a594ff';
function name(k){return (C[k]&&C[k][0])||k;}
function level(n){return LEVELS[n-1];}
function icon(c){if(c.st==='pass')return '<span role=img aria-label=Passing class=tt-rd-st>'+I.pass+'</span>';if(c.st==='partial')return '<span role=img aria-label=Partial class=tt-rd-st>'+I.part+'</span>';
  if(c.st==='na')return '<span role=img aria-label="Not checked" class=tt-rd-st>'+I.na+'</span>';
  return c.scored?'<span role=img aria-label=Missing class=tt-rd-st>'+I.miss+'</span>':'<span role=img aria-label="Not in place" class=tt-rd-st>'+I.off+'</span>';}
function badge(t,c,cls){return '<span class="tt-rd-badge'+(cls?' '+cls:'')+'" data-c='+(c||'gray')+'><span>'+t+'</span></span>';}
function logo(src,alt,size){return '<span class=tt-rd-lg style="--s:'+(size||16)+'px"><img alt="'+esc(alt||'')+'" src="'+esc(src)+'" loading=lazy decoding=async></span>';}
function domLogo(dm){return '/api/logo?domain='+encodeURIComponent(dm);}
function ago(iso){var s=Math.max(0,(Date.now()-Date.parse(iso))/1e3);if(s<90)return 'just now';var m=Math.round(s/60);if(m<60)return m+' minutes ago';var h=Math.round(m/60);if(h<24)return h+(h===1?' hour ago':' hours ago');var d=Math.round(h/24);return d+(d===1?' day ago':' days ago');}
function weight(c){var m=/^(\d+)/.exec(c.reach||'');return m?+m[1]:c.reach==='All pages'?1e4:c.reach==='Homepage'?1:0;}
// the brands of the workspace, coloured as in Explorer › Competitors (A to Z)
function brands(D){var L=((D&&D.ranking&&D.ranking.brands)||[]).slice().sort(function(a,b){return String(a.n||a.k).localeCompare(String(b.n||b.k),'en',{sensitivity:'base'});}),o={};
  L.forEach(function(b,i){o[b.k]={n:b.n||b.k,color:PAL[i%PAL.length],own:!!b.own,logo:b.logo||domLogo(b.k)};});return o;}
function agentIcon(k){return window.ttDfIcons&&ttDfIcons.svg?ttDfIcons.svg(k):'';}
// what the agent does about a check: a fix under way, a queued fix, or a check it keeps in place
function action(c){var ag=(C[c.key]&&C[c.key][2])||'techseo',n=AG[ag]+' agent';
  if(c.st==='pass')return {ag:ag,tone:'ok',t:'Kept in place',s:n+' \u00b7 checked daily'};
  if(c.st==='na')return {ag:ag,tone:'na',t:'Not checked yet',s:n};
  return c.scored?{ag:ag,tone:'run',t:'Fix in progress',s:n+' \u00b7 due tomorrow'}:{ag:ag,tone:'queue',t:'Fix queued',s:n+' \u00b7 this week'};}
function actionCell(c){var a=action(c),full=a.t+' \u00b7 '+a.s;
  return '<span class=tt-rd-act data-tone='+a.tone+' title="'+esc(full)+'"><span class=tt-rd-ag__i data-dfa-host>'+agentIcon(a.ag)+'</span><span class=tt-rd-tt><b>'+a.t+'</b> \u00b7 '+esc(a.s)+'</span></span>';}
window.ttRd={action:action,actionCell:actionCell,esc:esc,I:I,LEVELS:LEVELS,C:C,AG:AG,PAL:PAL,ME:ME,name:name,level:level,icon:icon,badge:badge,logo:logo,domLogo:domLogo,ago:ago,weight:weight,brands:brands,agentIcon:agentIcon};
})();
