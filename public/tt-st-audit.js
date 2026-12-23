(function(){
// Strategist drawer, "AI review" tab: the strategy behind a content (its goal, the questions it must win, the
// sites to displace, where it stands in the pipeline), an AI readiness score with four sub-scores, the checklist
// it is reviewed against, and its visibility in AI answers. Everything is computed from the content's own text
// and the workspace's scan records: nothing is invented, and a criterion that cannot be checked yet says so.
var ST=window.ttST;if(!ST||ST.audit)return;var h=ST.h,d=document;
var css=d.createElement('style');css.textContent=
  '.tt-au{display:flex;flex-direction:column;gap:14px;padding:2px 0 6px}'+
  '.tt-au *{box-sizing:border-box}'+
  '.tt-au__lead{margin:0;font-size:14px;line-height:1.55;color:var(--foreground);text-wrap:pretty}.tt-au__lead b{font-weight:600}'+
  '.tt-au__chips{display:flex;flex-wrap:wrap;gap:6px}'+
  '.tt-au__chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;height:26px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:500;background:color-mix(in oklch,var(--foreground) 5%,transparent);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--foreground) 10%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-au__chip img{width:14px;height:14px;border-radius:3px;background:#fff;flex:none}'+
  '.tt-au__lbl{margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--muted-foreground)}'+
  // pipeline
  '.tt-au__steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}'+
  '.tt-au__step{display:flex;flex-direction:column;gap:6px;min-width:0}'+
  '.tt-au__bar{height:4px;border-radius:999px;background:color-mix(in oklch,var(--foreground) 8%,transparent);overflow:hidden}'+
  '.tt-au__bar i{display:block;height:100%;width:100%;border-radius:inherit;background:var(--tt-au-ink);transform-origin:left;animation:ttAuGrow .6s var(--dl,0ms) cubic-bezier(.22,1,.36,1) both}'+
  '.tt-au__step b{font-size:12px;font-weight:600;color:var(--foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-au__step span{font-size:11.5px;color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-au__step:not([data-on]) b{color:var(--muted-foreground);font-weight:500}'+
  // score
  '.tt-au__score{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:22px}'+
  '.tt-au__ring{position:relative;width:118px;height:118px;flex:none}.tt-au__ring svg{width:100%;height:100%;transform:rotate(-90deg)}'+
  '.tt-au__ring circle{fill:none;stroke-width:9}.tt-au__ring .bg{stroke:color-mix(in oklch,var(--foreground) 8%,transparent)}'+
  '.tt-au__ring .fg{stroke:var(--tt-au-ink);stroke-linecap:round;stroke-dasharray:var(--len) 999;animation:ttAuRing .9s cubic-bezier(.22,1,.36,1) both}'+
  '.tt-au__val{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}'+
  '.tt-au__val b{font-size:30px;font-weight:650;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--foreground)}'+
  '.tt-au__val span{font-size:11px;font-weight:500;color:var(--muted-foreground)}'+
  '.tt-au__subs{display:flex;flex-direction:column;gap:10px;min-width:0}'+
  '.tt-au__sub{display:grid;grid-template-columns:minmax(0,92px) minmax(0,1fr) 34px;align-items:center;gap:10px;font-size:12.5px}'+
  '.tt-au__sub>span{color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-au__sub>b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}'+
  '.tt-au__sub .tt-au__bar{height:6px}.tt-au__sub .tt-au__bar i{width:var(--w)}'+
  '.tt-au__grade{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;background:color-mix(in oklch,var(--tt-au-tone) 14%,transparent);color:var(--tt-au-tone)}'+
  '.tt-au__grade::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}'+
  '.tt-au__head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}'+
  '.tt-au__note{margin:0;font-size:12px;line-height:1.45;color:var(--muted-foreground)}'+
  // checklist
  '.tt-au__list{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}'+
  '.tt-au__it{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:start;gap:10px;padding:10px 4px;border-top:1px solid color-mix(in oklch,var(--foreground) 7%,transparent);animation:ttAuIn .34s var(--dl,0ms) cubic-bezier(.22,1,.36,1) both}'+
  '.tt-au__it:first-child{border-top:0}'+
  '.tt-au__ic{display:grid;place-items:center;width:20px;height:20px;margin-top:1px;border-radius:50%;color:#fff}'+
  '.tt-au__ic svg{width:12px;height:12px}'+
  '.tt-au__it[data-s=pass] .tt-au__ic{background:#16a34a}.tt-au__it[data-s=warn] .tt-au__ic{background:#d97706}.tt-au__it[data-s=fail] .tt-au__ic{background:#dc2626}'+
  '.tt-au__it[data-s=wait] .tt-au__ic{background:transparent;box-shadow:inset 0 0 0 1.5px color-mix(in oklch,var(--foreground) 22%,transparent);color:var(--muted-foreground)}'+
  '.tt-au__t{display:flex;flex-direction:column;gap:2px;min-width:0}.tt-au__t b{font-size:13px;font-weight:600;color:var(--foreground)}.tt-au__t span{font-size:12px;line-height:1.4;color:var(--muted-foreground);text-wrap:pretty}'+
  '.tt-au__w{font-size:11px;font-weight:600;color:var(--muted-foreground);white-space:nowrap;padding-top:2px}'+
  // visibility tiles
  '.tt-au__kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}'+
  '.tt-au__kpi{display:flex;flex-direction:column;gap:4px;min-width:0;padding:12px;border-radius:12px;background:color-mix(in oklch,var(--foreground) 3%,transparent);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--foreground) 9%,transparent);animation:ttAuIn .34s var(--dl,0ms) cubic-bezier(.22,1,.36,1) both}'+
  '.tt-au__kpi span{font-size:11.5px;color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-au__kpi b{display:flex;align-items:baseline;gap:6px;font-size:20px;font-weight:650;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--foreground)}'+
  '.tt-au__kpi em{font-style:normal;font-size:12px;font-weight:600}.tt-au__kpi em[data-up]{color:#16a34a}.tt-au__kpi em[data-down]{color:#dc2626}'+
  '.tt-au__sk{display:flex;flex-direction:column;gap:10px}.tt-au__sk i{display:block;height:44px;border-radius:12px;background:color-mix(in oklch,var(--foreground) 7%,transparent);animation:ttAuSk 1.4s ease-in-out infinite}'+
  '.tt-sd{--tt-au-ink:var(--brand,#7c5cff)}'+
  '@media (min-width:1300px){.tt-au__kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}'+
  '@media (max-width:420px){.tt-au__score{grid-template-columns:1fr;justify-items:center}.tt-au__subs{width:100%}}'+
  '@keyframes ttAuGrow{from{transform:scaleX(0)}}@keyframes ttAuRing{from{stroke-dasharray:0 999}}@keyframes ttAuIn{from{opacity:0;transform:translateY(4px)}}@keyframes ttAuSk{50%{opacity:.5}}'+
  '@media (prefers-reduced-motion:reduce){.tt-au *{animation:none!important}}';
d.head.appendChild(css);

var STOP={what:1,which:1,with:1,from:1,that:1,this:1,your:1,best:1,does:1,should:1,there:1,their:1,about:1,when:1,where:1,will:1,have:1,into:1,more:1,most:1,than:1,some:1,they:1,them:1,much:1,many:1,very:1,also:1,just:1,need:1,pour:1,avec:1,dans:1,quel:1,quels:1,quelle:1,quelles:1,comment:1,sont:1,est:1,une:1,des:1,les:1};
var ICON={pass:'<path d="m3.5 8.5 3 3 6-7"/>',warn:'<path d="M8 4.5v4M8 11.5v.01"/>',fail:'<path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/>',wait:'<circle cx="8" cy="8" r="1"/>'};
function ic(s){return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[s]+'</svg>';}
function el(tag,cls,text){var n=d.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function uniq(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i;});}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
// a word counts as present when its stem is in the text (plurals and endings tolerated)
function has(text,w){w=norm(w).trim();if(!w)return false;if(text.indexOf(w)>=0)return true;var st=w.length>5?w.slice(0,w.length-2):w;return text.indexOf(st)>=0;}
function terms(p){return uniq(norm(p).split(/[^a-z0-9]+/).filter(function(w){return w.length>3&&!STOP[w];}));}
function covered(text,p){var t=terms(p);if(!t.length)return true;return t.filter(function(w){return has(text,w);}).length/t.length>=.6;}

// ---------- reading the text ----------
function read(md){md=String(md||'').replace(/\r/g,'');var plain=ST.doc.plain(md),words=plain.split(/\s+/).filter(Boolean).length;
  var heads=(md.match(/^#{1,4}\s+.+$/gm)||[]).map(function(x){return x.replace(/^#+\s+/,'');});
  var sentences=plain.split(/[.!?]+\s/).map(function(x){return x.trim();}).filter(function(x){return x.split(/\s+/).length>3;});
  var avg=sentences.length?Math.round(sentences.reduce(function(a,x){return a+x.split(/\s+/).length;},0)/sentences.length):0;
  return {md:md,plain:plain,low:norm(plain+' '+heads.join(' ')),words:words,heads:heads,qHeads:heads.filter(function(x){return /\?\s*$/.test(x);}).length,
    table:/^\s*\|.*\|\s*$/m.test(md)&&/^\s*\|?\s*:?-{2,}/m.test(md),chart:/^\s*```\s*chart/m.test(md),lists:(md.match(/^\s*([-*]|\d+\.)\s+/gm)||[]).length,
    links:(md.match(/\]\(https?:\/\/[^)\s]+\)/g)||[]).length,figures:(plain.match(/\d[\d,.]*\s?(%|x|×|pts?|k|M)?/g)||[]).length,first:(plain.split('\n')[0]||'').trim(),avg:avg};}

// ---------- the criteria ----------
function criteria(c,D,t){var post=c.kind==='post',ps=uniq((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;})),kws=uniq((c.keywords||[]).map(function(k){return String(k||'').trim();}));
  var pub=ST.canonical(c),live=pub&&pub.status==='live'&&pub.url,cites=D.citesOf[c.id]||[],out=[];
  function add(group,w,title,s,detail){out.push({g:group,w:w,t:title,s:s,d:detail});}
  var none=t===''?'The text is not written yet.':null,wait=t==null;
  function txt(group,w,title,fn){if(wait)add(group,w,title,'wait','Reading the text…');else if(none)add(group,w,title,'fail',none);else{var r=fn();add(group,w,title,r[0],r[1]);}}
  // coverage
  txt('Coverage',3,'Answers its target questions',function(){if(!ps.length)return ['warn','No buyer question is attached to this content yet.'];
    var n=ps.filter(function(p){return covered(t.low,p);}).length;return [n===ps.length?'pass':n/ps.length>=.5?'warn':'fail',n+' of '+ps.length+(ps.length===1?' question':' questions')+' answered in the text'];});
  txt('Coverage',2,'Keywords used in the text',function(){if(!kws.length)return ['warn','No keyword is set for this content.'];
    var miss=kws.filter(function(k){return !has(t.low,k);});return [miss.length?(miss.length<kws.length/2?'warn':'fail'):'pass',miss.length?'Missing: '+miss.slice(0,3).join(', ')+(miss.length>3?'…':''):'All '+kws.length+' keywords are present'];});
  var inTitle=kws.some(function(k){return has(norm(c.title+' '+(t&&t.heads?t.heads.join(' '):'')),k);});
  add('Coverage',1,post?'Keyword in the opening':'Keyword in the title or a heading',kws.length?(inTitle?'pass':'warn'):'warn',kws.length?(inTitle?'AI answers match the main topic at a glance':'None of the keywords is in the title or the headings'):'No keyword is set for this content.');
  // structure
  if(post){
    txt('Structure',2,'Length that gets read',function(){var w=t.words;return [w>=40&&w<=300?'pass':w<40?'warn':'warn',w+' words · the sweet spot is 40 to 300'];});
    txt('Structure',2,'Strong first line',function(){var l=t.first.length;return [l>0&&l<=140?'pass':'warn',l?l+' characters before the fold':'The post has no opening line'];});
  }else{
    txt('Structure',2,'In-depth length',function(){var w=t.words;return [w>=900?'pass':w>=500?'warn':'fail',w.toLocaleString('en-US')+' words · AI answers favour 900 and more'];});
    txt('Structure',2,'Clear sections',function(){var n=t.heads.length;return [n>=3?'pass':n?'warn':'fail',n+(n===1?' heading':' headings')+' · AI engines quote section by section'];});
    txt('Structure',1,'Question-led headings',function(){var n=t.qHeads;return [n?'pass':'warn',n?n+(n===1?' heading asks':' headings ask')+' the buyer\u2019s question':'No heading is phrased as a question'];});
    txt('Structure',1,'Easy to read',function(){var a=t.avg;return [a&&a<=22?'pass':a<=28?'warn':'fail',a?a+' words per sentence on average':'Not enough sentences to measure'];});
    txt('Structure',1,'Lists and steps',function(){return [t.lists?'pass':'warn',t.lists?t.lists+' list items AI can lift as steps':'No list or checklist in the text'];});
  }
  // evidence
  txt('Evidence',2,'Figures AI can quote',function(){var n=t.figures,v=t.table||t.chart;return [v&&n>=3?'pass':n>=3||v?'warn':'fail',(t.table?'Table':'')+(t.table&&t.chart?' and chart':t.chart?'Chart':'')+(v?' · ':'')+n+(n===1?' figure':' figures')+' in the text'];});
  if(!post)txt('Evidence',1,'Sources linked',function(){return [t.links?'pass':'warn',t.links?t.links+(t.links===1?' link':' links')+' to supporting pages':'No outbound source in the text'];});
  add('Evidence',1,'Cover image',c.image_url?'pass':'warn',c.image_url?'Ready for previews and social cards':'The cover is still pending');
  // distribution
  add('Distribution',2,'Published on its canonical page',live?'pass':c.status==='scheduled'?'wait':'fail',live?h.domain(pub.url):c.status==='scheduled'?'Scheduled for '+h.day(c.scheduled_at):'Not published yet');
  add('Distribution',2,'Cited by AI answers',cites.length?'pass':live?'warn':'wait',cites.length?cites.length+(cites.length===1?' citation':' citations')+' across '+uniq(cites.map(function(s){return s.engine;})).length+' AI engines':live?'No citation yet: scans check it again every week':'Checked once it is live');
  return out;}

var PTS={pass:1,warn:.5,fail:0,wait:0};
function scoreOf(list){var w=0,p=0;list.forEach(function(x){if(x.s==='wait')return;w+=x.w;p+=x.w*PTS[x.s];});return w?Math.round(p/w*100):null;}
function grade(v){return v==null?['Pending','var(--muted-foreground)']:v>=85?['Excellent','#16a34a']:v>=70?['Good','#2563eb']:v>=50?['Needs work','#d97706']:['Weak','#dc2626'];}

// ---------- blocks ----------
function strategy(c,D){var ps=uniq((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;})),own=D.sources||[];
  var rivals={};own.forEach(function(s){if(!s.is_own&&s.domain&&ps.indexOf(s.prompt)>=0)rivals[s.domain]=(rivals[s.domain]||0)+1;});
  var top=Object.keys(rivals).sort(function(a,b){return rivals[b]-rivals[a];}).slice(0,4),box=el('div','tt-au');
  var lead=el('p','tt-au__lead'),kind=c.kind==='post'?'post':'article';
  lead.innerHTML='This '+kind+' exists to make AI answers recommend your brand'+(c.slice?' to <b></b>':'')+(ps.length?', on <b></b> buyer '+(ps.length===1?'question':'questions'):'')+'.'+
    (top.length?' Today these answers cite <b></b> instead: the goal is to take that place.':'')+
    (typeof c.presence_before==='number'?' Starting point: your brand appeared in <b></b> of the answers.':'');
  var bs=lead.querySelectorAll('b'),i=0;if(c.slice)bs[i++].textContent=c.slice;if(ps.length)bs[i++].textContent=String(ps.length);if(top.length)bs[i++].textContent=top.slice(0,2).join(' and ');
  if(typeof c.presence_before==='number')bs[i++].textContent=Math.round(c.presence_before)+'%';box.appendChild(lead);
  if(ps.length){var w=el('div');w.appendChild(el('p','tt-au__lbl','Questions to win'));var ch=el('div','tt-au__chips');ps.slice(0,6).forEach(function(p){var s=el('span','tt-au__chip',p);s.title=p;ch.appendChild(s);});w.appendChild(ch);box.appendChild(w);}
  if(top.length){var r=el('div');r.appendChild(el('p','tt-au__lbl','Sites to displace'));var rc=el('div','tt-au__chips');top.forEach(function(dm){var s=el('span','tt-au__chip');s.innerHTML='<img alt="" decoding="async" src="'+h.esc(h.favicon(dm))+'">';s.appendChild(d.createTextNode(dm+' · '+rivals[dm]));rc.appendChild(s);});r.appendChild(rc);box.appendChild(r);}
  // where it stands
  var order=['planned','in_review','scheduled','published'],names={planned:'Planned',in_review:'In review',scheduled:'Scheduled',published:'Published'},at=order.indexOf(c.status);
  var dates={planned:c.created_date,in_review:null,scheduled:c.scheduled_at,published:c.published_at};
  var st=el('div');st.appendChild(el('p','tt-au__lbl','Pipeline'));var steps=el('div','tt-au__steps');
  order.forEach(function(k,j){var s=el('div','tt-au__step');if(j<=at)s.setAttribute('data-on','');var b=el('div','tt-au__bar');if(j<=at){var i2=el('i');i2.style.setProperty('--dl',(j*90)+'ms');b.appendChild(i2);}
    s.appendChild(b);s.appendChild(el('b',null,names[k]));s.appendChild(el('span',null,j<=at&&dates[k]?h.day(dates[k]):j===at+1?'Next':'—'));steps.appendChild(s);});
  st.appendChild(steps);box.appendChild(st);return box;}

function scoreBlock(list){var v=scoreOf(list),g=grade(v),box=el('div','tt-au');
  var head=el('div','tt-au__head'),met=list.filter(function(x){return x.s==='pass';}).length,checked=list.filter(function(x){return x.s!=='wait';}).length;
  var gr=el('span','tt-au__grade',g[0]);gr.style.setProperty('--tt-au-tone',g[1]);head.appendChild(gr);head.appendChild(el('span','tt-au__note',met+' of '+list.length+' criteria met'+(checked<list.length?' · '+(list.length-checked)+' to check later':'')));box.appendChild(head);
  var sc=el('div','tt-au__score'),ring=el('div','tt-au__ring'),C=2*Math.PI*50,len=v==null?0:C*v/100;
  ring.innerHTML='<svg viewBox="0 0 118 118" aria-hidden="true"><circle class="bg" cx="59" cy="59" r="50"></circle><circle class="fg" cx="59" cy="59" r="50" style="--len:'+len.toFixed(1)+'"></circle></svg><div class="tt-au__val"><b>'+(v==null?'—':v)+'</b><span>AI readiness</span></div>';
  ring.setAttribute('role','img');ring.setAttribute('aria-label','AI readiness score '+(v==null?'pending':v+' out of 100'));sc.appendChild(ring);
  var subs=el('div','tt-au__subs');['Coverage','Structure','Evidence','Distribution'].forEach(function(gname,j){var part=list.filter(function(x){return x.g===gname;}),sv=scoreOf(part);if(!part.length)return;
    var r=el('div','tt-au__sub');r.appendChild(el('span',null,gname));var b=el('div','tt-au__bar'),i=el('i');i.style.setProperty('--w',(sv==null?0:sv)+'%');i.style.setProperty('--dl',(120+j*80)+'ms');b.appendChild(i);r.appendChild(b);r.appendChild(el('b',null,sv==null?'—':String(sv)));subs.appendChild(r);});
  sc.appendChild(subs);box.appendChild(sc);
  box.appendChild(el('p','tt-au__note','Scored from this content\u2019s text and your workspace\u2019s AI scans, against what AI answers tend to quote. A guide to improve the content, not a ranking guarantee.'));
  return box;}

function checklist(list){var ul=el('ul','tt-au__list');var rank={fail:0,warn:1,wait:2,pass:3};
  list.slice().sort(function(a,b){return rank[a.s]-rank[b.s]||b.w-a.w;}).forEach(function(x,j){var li=el('li','tt-au__it');li.setAttribute('data-s',x.s);li.style.setProperty('--dl',Math.min(j*35,420)+'ms');
    var i=el('span','tt-au__ic');i.innerHTML=ic(x.s);i.setAttribute('aria-label',{pass:'Met',warn:'Partly met',fail:'Not met',wait:'Not checked yet'}[x.s]);li.appendChild(i);
    var t=el('span','tt-au__t');t.appendChild(el('b',null,x.t));t.appendChild(el('span',null,x.d));li.appendChild(t);li.appendChild(el('span','tt-au__w',x.g));ul.appendChild(li);});
  return ul;}

function visibility(c,D){var cites=D.citesOf[c.id]||[],ps=uniq((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;})),won=uniq(cites.map(function(s){return s.prompt;})).filter(function(p){return ps.indexOf(p)>=0;}).length;
  var box=el('div','tt-au__kpis'),ch=typeof c.presence_after==='number'&&typeof c.presence_before==='number'?Math.round(c.presence_after-c.presence_before):null;
  [['Prompt presence',typeof c.presence_after==='number'?Math.round(c.presence_after)+'%':'—',ch],['AI citations',String(cites.length)],['Questions won',ps.length?won+'/'+ps.length:'—'],['AI engines citing',String(uniq(cites.map(function(s){return s.engine;})).length)]].forEach(function(k,j){
    var t=el('div','tt-au__kpi');t.style.setProperty('--dl',(j*60)+'ms');t.appendChild(el('span',null,k[0]));var b=el('b',null,k[1]);
    if(k[2]!=null&&k[2]!==0){var e=el('em',null,(k[2]>0?'+':'')+k[2]+' pts');e.setAttribute(k[2]>0?'data-up':'data-down','');b.appendChild(e);}t.appendChild(b);box.appendChild(t);});
  return box;}

function view(c,D,K){var raw=ST.doc.cached(c.id),t=raw==null?null:raw===''?'':read(raw);
  if(raw==null)ST.doc.body(c.id).then(function(v){if(v!==false&&K.repaint)K.repaint(c.id,'audit');});
  var list=criteria(c,D,t),out=[];
  var a=K.section('Strategy');a.list.appendChild(strategy(c,D));out.push(a.el);
  var b=K.section('AI readiness');b.list.appendChild(scoreBlock(list));out.push(b.el);
  var e=K.section('Review checklist');e.list.appendChild(checklist(list));out.push(e.el);
  var g=K.section('Visibility in AI answers');g.list.appendChild(visibility(c,D));out.push(g.el);
  return out;}
ST.audit={view:view};
})();
