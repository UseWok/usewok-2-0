(function(){
// Technical SEO › the scores: readiness against competitors (scored checks passed, level by level), the access of the
// 54 AI crawlers (one square each), and the two health scores over the last audits.
if(window.ttRdCharts)return;
var U=window.ttRd,esc=U.esc;
// one segment per level, the same five-step scale as the level track: scored checks for levels 1-3, every check for 4-5
var KEYS=U.LEVELS.map(function(l){return l.scored.length?l.scored:l.optional;}),TOTAL=KEYS.reduce(function(a,L){return a+L.length;},0);
function head(t,s){return '<div class=tt-rd-kh><span class=tt-rd-h4>'+t+'</span>'+(s?'<span class=tt-rd-ks>'+s+'</span>':'')+'</div>';}
function bar(passed){return '<span class=tt-rd-sbar>'+KEYS.map(function(L,i){var p=passed[i]||0;
  return '<span class=tt-rd-seg><i style="width:'+(L.length?p/L.length*100:0)+'%"></i></span>';}).join('')+'</span>';}
function race(x){var R=x.R,mine=KEYS.map(function(L){return L.filter(function(k){return R.checks.some(function(c){return c.key===k&&c.st==='pass';});}).length;});
  var rows=[{d:x.me.domain,n:x.me.n,logo:x.me.logo,lvl:R.level,p:mine,me:true}];
  (x.rivals||[]).forEach(function(r){rows.push({d:r.domain,n:(x.B[r.domain]&&x.B[r.domain].n)||r.domain,logo:U.domLogo(r.domain),lvl:r.level,off:r.status!=='ok',
    p:KEYS.map(function(L){return r.status==='ok'?L.filter(function(k){return (r.pass||[]).indexOf(k)>=0;}).length:0;})});});
  var tot=function(z){return z.p.reduce(function(a,b){return a+b;},0);};rows.sort(function(a,b){return b.lvl-a.lvl||tot(b)-tot(a)||(b.me?1:0)-(a.me?1:0);});
  var rank=rows.map(function(z){return z.me;}).indexOf(true)+1;
  var body=rows.map(function(z){return '<li'+(z.me?' data-me':'')+' data-tip="'+esc(z.d+' \u00b7 '+tot(z)+' of '+TOTAL+' checks')+'">'+U.logo(z.logo,z.d,16)+'<span class=tt-rd-rn>'+esc(z.n)+'</span>'+bar(z.p)+
    '<b class=tt-rd-rl>'+(z.off?'\u2013':'L'+z.lvl)+'</b></li>';}).join('')+(x.rivals?'':'<li class=tt-rd-skl><i></i></li><li class=tt-rd-skl><i></i></li>');
  return '<section class="tt-rd-card tt-rd-kc">'+head('Readiness vs competitors',x.rivals&&x.rivals.length?'#'+rank+' of '+rows.length:'')+
    '<div class=tt-rd-kb><ul class=tt-rd-race>'+body+'</ul><div class=tt-rd-lgd>'+U.LEVELS.map(function(l){return '<span><i data-l='+l.n+'></i>'+l.name+'</span>';}).join('')+'</div></div></section>';}
function access(x){var all=x.a.crawl||[],c={allowed:0,partial:0,blocked:0};all.forEach(function(b){c[b.status]++;});
  var T=[['userQuery','User Query'],['search','Search'],['training','Training'],['other','Other']];
  var grid=T.map(function(t){var L=all.filter(function(b){return b.type===t[0];});return '<div class=tt-rd-wr><span class=tt-rd-wl>'+t[1]+'<b>'+L.length+'</b></span><span class=tt-rd-wf>'+
    L.map(function(b){return '<i data-s='+b.status+' data-tip="'+esc(b.ua+' \u00b7 '+b.status)+'"></i>';}).join('')+'</span></div>';}).join('');
  return '<section class="tt-rd-card tt-rd-kc">'+head('AI crawler access',all.length+' crawlers')+'<div class=tt-rd-kb><div class=tt-rd-big><b>'+c.allowed+'</b><span>fully open</span></div>'+
    '<div class=tt-rd-waf>'+grid+'</div><div class=tt-rd-lgd><span><i data-s=allowed></i>Allowed '+c.allowed+'</span><span><i data-s=partial></i>Partial '+c.partial+'</span><span><i data-s=blocked></i>Blocked '+c.blocked+'</span></div></div></section>';}
function line(H,k,W,Hh){if(!H.length)return '';var n=H.length,pts=H.map(function(h,i){return [n<2?W/2:i/(n-1)*W,Hh-(h[k]||0)/100*Hh];});
  return '<path d="'+pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);}).join('')+'" class=tt-rd-ln data-k='+k+' />'+
    '<circle cx='+pts[n-1][0].toFixed(1)+' cy='+pts[n-1][1].toFixed(1)+' r=3 class=tt-rd-lp data-k='+k+' />';}
function dl(now,before){if(before==null)return '';var d=now-before;return d?'<em data-g='+(d>0?1:0)+'>'+(d>0?'+':'\u2212')+Math.abs(d)+'</em>':'<em>\u00b10</em>';}
function health(x){var a=x.a,pv=x.v.previous,H=(x.v.history||[]).slice(-10),W=240,Hh=64;
  return '<section class="tt-rd-card tt-rd-kc">'+head('Site health',H.length+' audit'+(H.length===1?'':'s'))+'<div class=tt-rd-kb><div class=tt-rd-hs>'+
    '<div><span class=tt-rd-hk><i data-k=ai></i>AI search</span><b>'+a.ai_health+'</b>'+dl(a.ai_health,pv&&pv.ai_health)+'</div>'+
    '<div><span class=tt-rd-hk><i data-k=health></i>Technical</span><b>'+a.health+'</b>'+dl(a.health,pv&&pv.health)+'</div></div>'+
    '<svg class=tt-rd-spark viewBox="-4 -4 '+(W+8)+' '+(Hh+8)+'" preserveAspectRatio=none aria-hidden=true><line x1=0 x2='+W+' y1='+Hh/2+' y2='+Hh/2+' class=tt-rd-gl /><line x1=0 x2='+W+' y1='+Hh+' y2='+Hh+' class=tt-rd-gl />'+line(H,'health',W,Hh)+line(H,'ai',W,Hh)+'</svg>'+
    '<p class=tt-rd-hw>How easily Google and AI assistants can read, trust and cite your pages.</p>'+
    '<div class=tt-rd-hf><span><b>'+fixed(x)+'</b> fixed since last audit</span><span><b>'+a.errors+'</b> errors being fixed</span><span><b>'+a.pages_blocked_ai+'</b> pages closed to AI</span></div></div></section>';}
// findings that went away or shrank since the previous audit
function fixed(x){return (x.v.changes||[]).reduce(function(n,c){return n+Math.max(0,c.before-c.now);},0);}
function render(x){return '<div class=tt-rd-kpis>'+race(x)+access(x)+health(x)+'</div>';}
window.ttRdCharts={render:render};
})();
