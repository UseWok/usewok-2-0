(function(){
// Technical SEO › agent readiness: the level track (your site and your competitors on the five levels), the checks
// left to unlock the next level, and every check grouped by the level it unlocks. A row opens what was read.
if(window.ttRdLevel)return;
var U=window.ttRd,esc=U.esc,I=U.I;
function pos(level,progress){return Math.min(100,(level+(progress||0))*20);}
function rivalLabel(r){return r.status!=='ok'?'Turned away':r.level?'Level '+r.level+' \u00b7 '+U.level(r.level).name:'Level 0';}
function ring(x,dm){var b=x.B[dm];return b?b.color:U.PAL[(x.rivals||[]).map(function(r){return r.domain;}).indexOf(dm)%U.PAL.length];}

// ---------- the level card ----------
function hero(x){var R=x.R,L=R.level?U.level(R.level):null,p=pos(R.level,R.progress);
  var groups={};(x.rivals||[]).forEach(function(r){var k=r.status==='ok'?pos(r.level,r.progress).toFixed(2):'0.00';(groups[k]=groups[k]||[]).push(r);});
  var stacks=Object.keys(groups).map(function(k){return '<div class=tt-rd-stk style="left:'+k+'%">'+groups[k].map(function(r){var on=x.cmp===r.domain;
    return '<span role=button tabindex=0 aria-pressed='+on+' data-rd=cmp data-d="'+esc(r.domain)+'" data-tip="'+esc(r.domain+' \u00b7 '+rivalLabel(r))+'" aria-label="Compare with '+esc(r.domain)+', '+esc(rivalLabel(r))+'" class=tt-rd-rv style="--ring:'+ring(x,r.domain)+'">'+U.logo(U.domLogo(r.domain),r.domain,16)+'</span>';}).join('')+'</div>';}).join('');
  var dots=[1,2,3,4,5].map(function(n){var st=n<=R.level?'done':n===R.level+1?'next':'';
    return '<span aria-hidden=true class=tt-rd-dot data-s="'+st+'" style="left:'+n*20+'%">'+(st==='done'?I.check:'')+'</span>';}).join('');
  var labels=U.LEVELS.map(function(l){return '<div><div class=tt-rd-ll'+(l.n>R.level+1?' data-dim':'')+'><span>'+l.name+'</span>'+U.badge('Level '+l.n,l.n<=R.level?'green':'gray','tt-rd-cap')+'</div></div>';}).join('');
  return '<section class="tt-rd-card tt-rd-hero" aria-labelledby=tt-rd-lvl><div aria-hidden=true class=tt-rd-glow></div>'+
    '<div class=tt-rd-hero__t><div id=tt-rd-lvl class=tt-rd-hero__id><div class=tt-rd-hero__h><h2 class=tt-rd-h1s>'+(L?L.name:'Not reachable')+'</h2>'+U.badge('Level <b class=tt-rd-n>'+R.level+'</b>','gray')+'</div>'+
    '<p class=tt-rd-bl>'+esc(L?L.lead:'AI agents are turned away before they reach your pages.')+'</p></div></div>'+
    '<div class=tt-rd-hero__b><div class=tt-rd-trk><div class=tt-rd-mks>'+stacks+
    '<div class=tt-rd-me style="left:'+Math.max(p,2)+'%"><div><span tabindex=0 class=tt-rd-me__l data-tip="'+esc(x.me.n+' \u00b7 '+(L?'Level '+R.level+' \u00b7 '+L.name:'Level 0'))+'" aria-label="'+esc(x.me.n)+', Level '+R.level+'">'+U.logo(x.me.logo,x.me.domain,32)+'</span><span class=tt-rd-me__s></span></div></div></div>'+
    '<div class=tt-rd-bar><span aria-hidden=true class=tt-rd-hatch></span><span class=tt-rd-fill style="width:'+R.level*20+'%"></span>'+
    '<span class=tt-rd-prog style="left:'+R.level*20+'%;width:'+(R.progress||0)*20+'%"></span>'+dots+'</div>'+
    '<div class=tt-rd-lbls>'+labels+'</div></div></div></section>';}

// ---------- competitors that pass a check ----------
function rivals(x,c){if(!x.rivals)return '<span class=tt-rd-sk aria-label="Auditing competitors"><i></i><i></i><i></i></span>';
  var ok=x.rivals.filter(function(r){return r.status==='ok'&&r.pass.indexOf(c.key)>=0;});
  if(x.cmp){var r=x.rivals.filter(function(z){return z.domain===x.cmp;})[0];return r&&ok.indexOf(r)>=0?'<span class=tt-rd-cl>'+U.logo(U.domLogo(r.domain),r.domain,16)+'</span>':'<span class=tt-rd-t3>\u2013</span>';}
  if(!ok.length)return '<span class=tt-rd-t3>\u2013</span>';
  return '<span class=tt-rd-cl>'+ok.slice(0,3).map(function(r){return '<span data-tip="'+esc(r.domain)+'">'+U.logo(U.domLogo(r.domain),r.domain,16)+'</span>';}).join('')+
    (ok.length>3?'<button type=button class=tt-rd-more data-rd=row data-k="'+c.key+'" aria-label="Show all '+ok.length+' competitor domains that pass">+'+(ok.length-3)+'</button>':'')+'</span>';}

// ---------- what a check read ----------
function detail(x,c){var info=U.C[c.key]||[],ag=info[2]||'techseo',urls=c.urls||[];
  var rv=x.rivals?x.rivals.map(function(r){var p=r.status==='ok'&&r.pass.indexOf(c.key)>=0;return '<li>'+U.logo(U.domLogo(r.domain),r.domain,16)+'<span>'+esc(r.domain)+'</span>'+(r.status!=='ok'?'<em>Turned away</em>':p?'<em data-ok>Passing</em>':'<em>Not in place</em>')+'</li>';}).join(''):'';
  return '<div role=row class=tt-rd-det><div role=cell><div class=tt-rd-det__g><div><p class=tt-rd-det__k>What is read</p><p class=tt-rd-det__v>'+esc(info[1]||'')+'</p>'+
    (urls.length?'<p class=tt-rd-det__k>Pages concerned</p><ul class=tt-rd-urls>'+urls.slice(0,6).map(function(u){var t;try{t=new URL(u).pathname||'/';}catch(e){t=u;}return '<li><a href="'+esc(u)+'" target=_blank rel=noopener>'+esc(t)+'</a></li>';}).join('')+'</ul>'+(urls.length>6?'<p class=tt-rd-t3>and '+(urls.length-6)+' more</p>':''):'')+'</div>'+
    (rv?'<div><p class=tt-rd-det__k>Competitors</p><ul class=tt-rd-rvl>'+rv+'</ul></div>':'')+'</div>'+
    '<p class=tt-rd-ag><span class=tt-rd-ag__i data-dfa-host>'+U.agentIcon(ag)+'</span>'+(c.st==='pass'?'Kept in place by the <b>'+U.AG[ag]+'</b> agent':'Assigned to the <b>'+U.AG[ag]+'</b> agent')+'</p></div></div>';}

// ---------- a table of checks ----------
function row(x,c){var open=!!x.det[c.key];
  return '<div tabindex=0 role=row aria-expanded='+open+' aria-label="Open '+esc(U.name(c.key))+'" class=tt-rd-tr data-rd=row data-k="'+c.key+'"'+(open?' data-open':'')+'>'+
    '<div role=cell class=tt-rd-td>'+U.icon(c)+'<span class="tt-rd-tt">'+esc(U.name(c.key))+'</span></div>'+
    '<div role=cell class=tt-rd-td><span class=tt-rd-tt>'+esc(c.reach||'\u2013')+'</span></div>'+
    '<div role=cell class=tt-rd-td>'+rivals(x,c)+'</div><div role=cell class=tt-rd-td>'+U.actionCell(c)+'</div><div role=cell class="tt-rd-td tt-rd-end">'+I.chev+'</div></div>'+(open?detail(x,c):'');}
function table(x,scored,optional){var head='<div role=row class=tt-rd-thr><div role=columnheader>Check</div><div role=columnheader>Reach</div><div role=columnheader>Competitors</div><div role=columnheader>Action</div><div role=columnheader></div></div>';
  return '<div class=tt-rd-tw><div role=table class=tt-rd-tbl>'+head+'<div role=rowgroup class=tt-rd-tb>'+scored.map(function(c){return row(x,c);}).join('')+
    (optional.length?'<div role=row class=tt-rd-opt><div role=cell><p>Optional</p><span>Worth fixing, but doesn\u2019t change your level</span></div></div>'+optional.map(function(c){return row(x,c);}).join(''):'')+'</div></div></div>';}

// ---------- unlock the next level ----------
function unlock(x){var R=x.R,next=R.level<3?U.level(R.level+1):null,C=R.checks,t,s,list;
  var by=function(a,b){return U.weight(b)-U.weight(a);};
  if(next){list=C.filter(function(c){return c.lvl===next.n&&c.scored&&c.st!=='pass';}).sort(by);
    t='Unlock Level '+next.n+' \u00b7 '+next.name;s=list.length+' scored check'+(list.length===1?'':'s')+' to clear, widest reach first';}
  else{list=C.filter(function(c){return c.lvl<=3&&!c.scored&&c.st!=='pass'&&c.st!=='na';}).sort(by).slice(0,6);
    t='Level 3 \u00b7 Readable reached';s=list.length?'Every scored check passes \u00b7 the optional checks worth fixing next, widest reach first':'Every check of the first three levels passes';}
  return '<section class=tt-rd-sec><div class=tt-rd-sh><div><h2 class=tt-rd-h3>'+t+'</h2><p class=tt-rd-sub>'+s+'</p></div>'+
    '<button type=button class=tt-rd-btn data-rd=agents title="Open the Technical SEO agent"><span class=tt-rd-agst data-dfa-host>'+['techseo','visibility','writer'].map(function(k){return '<span>'+U.agentIcon(k)+'</span>';}).join('')+'</span>Handled by AI agents</button></div>'+
    (list.length?'<div class="tt-rd-card tt-rd-info">'+table(x,list,[])+'</div>':'')+'</section>';}

// ---------- every check, grouped by level ----------
function keep(x,c){return x.f==='work'?c.st==='fail'||c.st==='partial':x.f==='pass'?c.st==='pass':true;}
function group(x,l){var R=x.R,all=R.checks.filter(function(c){return c.lvl===l.n;}),sc=all.filter(function(c){return c.scored;}),op=all.filter(function(c){return !c.scored;});
  var A=sc.filter(function(c){return keep(x,c);}),B=op.filter(function(c){return keep(x,c);});if(!A.length&&!B.length)return '';
  var n=sc.length?sc.filter(function(c){return c.st==='pass';}).length+' of '+sc.length+' scored':op.filter(function(c){return c.st==='pass';}).length+' of '+op.length+' optional';
  var st=l.n<=R.level?U.badge('Cleared','green','tt-rd-hb'):l.n===R.level+1&&sc.length?U.badge('Next level','gray','tt-rd-hb'):U.badge('Locked','gray','tt-rd-hb');
  var open=x.open[l.n]!=null?x.open[l.n]:l.n===R.level+1&&!!sc.length;
  return '<div class="tt-rd-card tt-rd-info tt-rd-grp"'+(open?' data-open':'')+'><button type=button class=tt-rd-gh data-rd=grp data-n='+l.n+' aria-expanded='+open+'>'+
    '<span class=tt-rd-gt><span class=tt-rd-h4>'+l.name+'</span>'+U.badge('Level '+l.n,'gray','tt-rd-cap')+'<span class=tt-rd-gi data-tip="'+esc(l.note||l.lead)+'">'+I.info+'</span></span>'+
    '<span class=tt-rd-gn>'+n+'</span>'+st+I.down+'</button>'+(open?table(x,A,B):'')+'</div>';}
function checks(x){var tabs=[['all','All'],['work','Needs work'],['pass','Passing']].map(function(t){return '<button type=button role=tab class=tt-rd-tab data-rd=f data-f='+t[0]+' aria-selected='+(x.f===t[0])+'>'+t[1]+'</button>';}).join('');
  var body=U.LEVELS.map(function(l){return group(x,l);}).join('');
  return '<div class=tt-rd-tabs role=tablist>'+tabs+'</div><div class=tt-rd-grps>'+(body||'<p class=tt-rd-none>No check in this list.</p>')+'</div>';}

window.ttRdLevel={hero:hero,unlock:unlock,checks:checks};
})();
