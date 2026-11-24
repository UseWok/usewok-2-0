(function(){
// Free Tools, category 2: editorial intelligence & information gain (tools 5 to 10). Everything runs in the browser.
var T=window.ttTW;if(!T)return;
var d=document,q=T.q,qa=T.qa,esc=T.esc,S=T.S,I=T.I;
var IC={
  fluff:S('<path d="M2.75 4.25h12.5M2.75 8.25h7M2.75 12.25h4.5"/><path d="M11.25 10.75l4 4M15.25 10.75l-4 4"/>'),
  table:S('<rect x="2.75" y="3.25" width="12.5" height="11.5" rx="2"/><path d="M2.75 7.25h12.5M7.25 7.25v7.5M2.75 11h12.5"/>'),
  magnet:S('<path d="M4.25 2.75h3v6.5a1.75 1.75 0 0 0 3.5 0v-6.5h3v6.5a4.75 4.75 0 0 1-9.5 0z"/><path d="M4.25 5.75h3M10.75 5.75h3"/>'),
  vs:S('<rect x="2.25" y="3.25" width="5.5" height="11.5" rx="1.5"/><rect x="10.25" y="3.25" width="5.5" height="11.5" rx="1.5"/><path d="M4 6.75h2M4 9h2M12 6.75h2M12 9h2"/>'),
  scale:S('<path d="M9 2.75v12.5M5.75 15.25h6.5M3.5 5.25h11"/><path d="M3.5 5.25L1.75 9.75a1.85 1.85 0 0 0 3.5 0zM14.5 5.25l-1.75 4.5a1.85 1.85 0 0 0 3.5 0z"/>'),
  book:S('<path d="M2.25 3.75h4.5A2.25 2.25 0 0 1 9 6v9a1.5 1.5 0 0 0-1.5-1.5H2.25zM15.75 3.75h-4.5A2.25 2.25 0 0 0 9 6v9a1.5 1.5 0 0 1 1.5-1.5h5.25z"/>'),
  x:S('<path d="M4.75 4.75l8.5 8.5M13.25 4.75l-8.5 8.5"/>',1.75),
  cut:S('<circle cx="4.5" cy="13" r="2"/><circle cx="4.5" cy="5" r="2"/><path d="M6.2 6.1L15 13M6.2 11.9L15 5"/>')
};
function cap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s;}
function rx(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
// matches whole phrases, apostrophe and hyphen tolerant; group 1 = boundary char, group 2 = phrase
function phraseRe(list){return new RegExp('(^|[^\\p{L}\\p{N}])('+list.slice().sort(function(a,b){return b.length-a.length;}).map(function(p){return rx(p).replace(/'/g,"['’]").replace(/ /g,'\\s+').replace(/-/g,'[-‑ ]?');}).join('|')+')(?=$|[^\\p{L}\\p{N}])','giu');}
function each(re,txt,fn){re.lastIndex=0;var m;while((m=re.exec(txt))){var s=m.index+(m[1]||'').length;fn(s,s+m[2].length,m);if(re.lastIndex===m.index)re.lastIndex++;}}
// paints non-overlapping marks; earlier marks in the list win
function paint(txt,marks){var occ=new Uint8Array(txt.length+1),acc=[];
  marks.forEach(function(m){for(var i=m.s;i<m.e;i++)if(occ[i])return;for(i=m.s;i<m.e;i++)occ[i]=1;acc.push(m);});
  acc.sort(function(a,b){return a.s-b.s;});var o='',p=0;
  acc.forEach(function(m){o+=esc(txt.slice(p,m.s))+'<mark class="tw-mk '+m.c+'"'+(m.t?' title="'+esc(m.t)+'"':'')+'>'+esc(txt.slice(m.s,m.e))+'</mark>';p=m.e;});return o+esc(txt.slice(p));}
function wc(s){return T.words(s);}
function seg(name,opts,on){return '<div class=tw-seg role=group aria-label="'+esc(name)+'">'+opts.map(function(o){return '<button type=button data-'+name+'="'+o[0]+'" aria-pressed='+(o[0]===on)+'>'+esc(o[1])+'</button>';}).join('')+'</div>';}
function segOn(el,name,v){qa('[data-'+name+']',el).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-'+name)===v?'true':'false');});}
function stat(v,l){return '<div class=tw-stat><b>'+v+'</b><span>'+esc(l)+'</span></div>';}
function legend(items){return '<div class=tw-legend>'+items.map(function(x){return '<span><i class="sw '+x[0]+'"></i>'+esc(x[1])+'</span>';}).join('')+'</div>';}
// editor box with an Edit / Highlight switch, shared by tools 5, 9 and 10
function editor(el,o){
  el.insertAdjacentHTML('beforeend','<div class=tw-box data-ed><div class=tw-h><span>'+esc(o.title)+' <em class=tw-wc data-wc>0 words</em></span><div class=tw-row style="gap:6px;align-items:center"><button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button><button type=button class="tw-btn s sm" data-clr>Clear</button>'+seg('ev',[['hl','Highlight'],['ed','Edit']],'ed')+'</div></div>'+
    '<textarea class=tw-ta data-src style="min-height:300px" placeholder="'+esc(o.ph)+'" aria-label="'+esc(o.title)+'"></textarea><div class=tw-hlv data-hl data-tt-notr hidden></div>'+(o.legend?legend(o.legend):'')+'</div>');
  var box=q('[data-ed]',el),ta=q('[data-src]',box),hl=q('[data-hl]',box),mode='ed';
  function setMode(m){mode=m;segOn(box,'ev',m);ta.hidden=m!=='ed';hl.hidden=m!=='hl';if(m==='ed')ta.focus();}
  var run=T.debounce(function(){q('[data-wc]',box).textContent=T.num(wc(ta.value))+' words';o.run(ta.value,hl);},140);
  ta.addEventListener('input',run);
  ta.addEventListener('paste',function(){setTimeout(function(){run();if(ta.value.trim())setMode('hl');},0);});
  box.addEventListener('click',function(e){var b;if((b=e.target.closest('[data-ev]'))){setMode(b.getAttribute('data-ev'));return;}
    if(e.target.closest('[data-ex]')){ta.value=o.example;run();setMode('hl');return;}
    if(e.target.closest('[data-clr]')){ta.value='';run();setMode('ed');}});
  hl.addEventListener('dblclick',function(){setMode('ed');});
  run();return {ta:ta,hl:hl,run:run};}

// ---------- 5. AI fluff detector & information gain ----------
var FLUFF=["in today's fast-paced digital world","in today's digital age","in today's fast-paced world","in today's world","in the ever-evolving landscape","ever-evolving","ever-changing landscape","rapidly evolving","in the realm of","delve into","delves into","delve deeper","dive into","dive deep","deep dive","let's dive in","let's dive into","without further ado","buckle up","crucial aspect","crucial role","plays a crucial role","plays a vital role","plays a pivotal role","pivotal role","it's important to note","it is important to note","it's worth noting","it is worth noting","it goes without saying","needless to say","at the end of the day","when it comes to","in conclusion","to sum up","in summary","all in all","last but not least","first and foremost","navigate the complexities","navigating the complexities","unlock the power of","unlock the potential","unlock the full potential","unleash the power","harness the power of","leverage","leveraging","game-changer","game changer","game-changing","revolutionize","revolutionizing","cutting-edge","state-of-the-art","seamless","seamlessly","robust","holistic approach","synergy","paradigm shift","rich tapestry","tapestry","a testament to","testament to","embark on a journey","embark on","elevate your","empower you","streamline your","foster","bustling","vibrant","a myriad of","myriad","a plethora of","plethora","multifaceted","intricacies","in essence","moreover","furthermore","it's no secret","the world of","whether you're a","whether you are a","look no further","stay ahead of the curve","ahead of the curve","take it to the next level","to the next level","the key to success","key takeaways","in this article, we will","in this article, we'll","in this blog post","in this guide, we'll","we'll explore","let's explore","read on to","stay tuned","the power of","a must-have","must-have","one-stop shop","comprehensive guide","ultimate guide","everything you need to know","supercharge","skyrocket","transformative","transform the way","redefine","shed light on","sheds light on","pave the way","paving the way","at its core","bridge the gap","resonate with","resonates with","cannot be overstated","can't be overstated","commendable","meticulous","meticulously","bespoke","unparalleled","second to none","hidden gem","treasure trove","a wide range of","a wide array of","a variety of","due to the fact that","in order to","serves as a","stands as a","acts as a catalyst","a catalyst for","the importance of","a crucial","a vital","an essential","is essential","is paramount","paramount","imperative","navigate the","navigating the","dynamic landscape","digital landscape","competitive landscape","innovative solutions","optimal","utilize","utilizing","facilitate","enhance your","boost your","in the digital era","the digital realm","it's crucial to","it is crucial to","remember that","think of it as","imagine a world","picture this","ready to take","are you ready to","the bottom line","the takeaway","unlocking","elevating","empowering","fostering"];
var CONN=['however','therefore','thus','hence','also','in addition','additionally','as a result','on the other hand','in fact','of course','in other words','as well as','besides','likewise','similarly','accordingly','overall','consequently','nevertheless','notably','indeed','ultimately','essentially','basically','actually','really','very','truly','simply'];
var FIX={'in order to':'to','due to the fact that':'because','utilize':'use','utilizing':'using','leverage':'use','leveraging':'using','a wide range of':'name how many','a variety of':'name how many','a plethora of':'give the number','a myriad of':'give the number','facilitate':'help','plays a crucial role':'say what it does','plays a vital role':'say what it does','plays a pivotal role':'say what it does','delve into':'cover','dive into':'look at','let\'s dive in':'cut it','seamless':'say what connects to what','robust':'say what it survives','cutting-edge':'name the technology','state-of-the-art':'name the technology','game-changer':'give the before/after number','game-changing':'give the before/after number','in conclusion':'cut it','moreover':'cut it or use "and"','furthermore':'cut it or use "and"'};
var FRE=phraseRe(FLUFF),CRE=phraseRe(CONN);
var NUMRE=/(^|[^\p{L}\p{N}])((?:[$€£¥]\s?)?\d+(?:[.,]\d+)*(?:\s?(?:%|percent|x|k|m|bn|million|billion|thousand|ms|seconds?|minutes?|hours?|days?|weeks?|months?|years?|kb|mb|gb|tb|users|customers|companies|people|times))?\+?)(?=$|[^\p{L}\p{N}])/giu;
var ENTRE=/(^|[^\p{L}\p{N}])([A-Z][\p{L}\p{N}&'’.-]*(?:\s+(?:of\s+|de\s+|&\s+)?[A-Z][\p{L}\p{N}&'’-]*)*)(?=$|[^\p{L}\p{N}])/gu;
var CAPSTOP=/^(I|A|An|The|This|That|These|Those|It|Its|In|On|At|For|And|But|Or|So|If|When|While|With|Our|We|You|Your|They|Their|He|She|My|Here|There|What|Why|How|Who|Which|Let's|Let|Moreover|Furthermore|However|Also|Then|Today|Now|Yes|No)$/;
function facts(txt){var out=[];
  each(NUMRE,txt,function(s,e){out.push({s:s,e:e,c:'ok',t:'Fact: number or data'});});
  each(ENTRE,txt,function(s,e,m){var w=m[2].replace(/[.'’-]+$/,''),e2=s+w.length,multi=/\s/.test(w),inner=/[A-Z0-9]/.test(w.slice(1));
    var before=txt.slice(0,s).replace(/[\s"“(]+$/,''),start=!before||/[.!?:\n]$/.test(before);
    if(w.length<2||CAPSTOP.test(w)||(start&&!multi&&!inner))return;
    if(start&&multi&&CAPSTOP.test(w.split(/\s+/)[0])){var r=w.replace(/^\S+\s+/,'');s=e2-r.length;}
    out.push({s:s,e:e2,c:'ok',t:'Fact: named entity'});});
  return out;}
var FLUFF_EX="In today's fast-paced digital world, content marketing plays a crucial role in the success of any business. Let's dive in.\n\nIt's important to note that leveraging cutting-edge tools can help you unlock the full potential of your brand. Moreover, a seamless strategy is a game-changer in the ever-evolving landscape of SEO, and it's no secret that the key to success is consistency.\n\nIn 2024, HubSpot found that 82% of marketers actively invest in content, and Semrush reports that articles over 3,000 words get 3x more traffic than posts under 900 words. Ahrefs analyzed 14 billion pages and found that 96.55% get no traffic from Google.\n\nAt the end of the day, it's all about delivering value to your audience.";
function mountFluff(el){
  el.innerHTML='<div class=tw-2><div class=tw-col data-l></div><div class="tw-sticky tw-col" data-r></div></div>';
  var R=q('[data-r]',el);
  editor(q('[data-l]',el),{title:'Your article',ph:'Paste an article, an intro or any AI-written draft. Clichés turn red instantly…',example:FLUFF_EX,legend:[['bad','AI cliché'],['warn','Filler connector'],['ok','Fact or named entity']],run:function(txt,hl){
    var fl=[],cn=[],off={};
    each(FRE,txt,function(s,e,m){var k=m[2].toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ');fl.push({s:s,e:e,c:'bad',t:'AI cliché: '+(FIX[k]?'→ '+FIX[k]:'cut it or replace it with a fact')});off[k]=(off[k]||0)+1;});
    each(CRE,txt,function(s,e){cn.push({s:s,e:e,c:'warn',t:'Filler connector'});});
    var fa=facts(txt),all=fl.concat(fa,cn);hl.innerHTML=txt.trim()?paint(txt,all):'';
    // keep only marks that survived overlap resolution, for honest counts
    var used=new Uint8Array(txt.length+1),cnt={bad:0,ok:0,warn:0},fw=0;
    all.forEach(function(m){for(var i=m.s;i<m.e;i++)if(used[i])return;for(i=m.s;i<m.e;i++)used[i]=1;cnt[m.c]++;if(m.c==='bad')fw+=wc(txt.slice(m.s,m.e));});
    var W=wc(txt),bla=W?fw/W*100:0,per=W?cnt.ok/W*100:0,den=cnt.ok+cnt.bad+cnt.warn?cnt.ok/(cnt.ok+cnt.bad+cnt.warn):0;
    var sc=W?Math.round(Math.max(0,Math.min(100,den*60+Math.min(40,per*4)-bla*2))):0;
    if(!W){R.innerHTML='<div class=tw-box><div class=tw-ghost><b>Your blabla score shows up here</b>Paste any article: we flag '+FLUFF.length+' AI clichés and measure how many real facts you give per 100 words.</div></div>';return;}
    var V=bla>=8||sc<40?['Sounds like generic AI','Readers and answer engines skim past this. Cut the red phrases and replace them with numbers, names and dates.']:sc<70?['Some fluff, some substance','The facts are there, but filler dilutes them. Trim the red phrases to raise your information gain.']:['Dense and quotable','High information gain: plenty of facts, almost no filler. This is the kind of text AI assistants cite.'];
    var top=Object.keys(off).sort(function(a,b){return off[b]-off[a];}).slice(0,8);
    R.innerHTML='<div class=tw-box><div class=tw-verdict>'+T.ring(sc)+'<div><h4>'+V[0]+'</h4><p>'+V[1]+'</p></div></div></div>'+
      '<div class=tw-stats>'+stat(bla.toFixed(1)+'%','Blabla (words in clichés)')+stat(Math.round(den*100)+'%','Factual density')+stat(per.toFixed(1),'Facts per 100 words')+stat(cnt.bad,'AI clichés found')+'</div>'+
      '<div class=tw-box><h3>Facts vs filler</h3><div class=tw-split><i class=ok style="flex:'+(cnt.ok||0.001)+'"></i><i class=bad style="flex:'+(cnt.bad||0.001)+'"></i><i class=warn style="flex:'+(cnt.warn||0.001)+'"></i></div>'+legend([['ok',cnt.ok+' facts'],['bad',cnt.bad+' clichés'],['warn',cnt.warn+' connectors']])+'</div>'+
      '<div class=tw-box><h3>Top offenders</h3>'+(top.length?'<ul class=tw-offs data-tt-notr>'+top.map(function(k){return '<li><b>'+esc(k)+'</b><span>'+(FIX[k]?'→ '+esc(FIX[k]):'Cut it or replace it with a fact')+'</span><em>×'+off[k]+'</em></li>';}).join('')+'</ul>':'<p class=tw-hint style=margin:0>No AI cliché found. Nice.</p>')+'</div>';
    T.animRings(R);}});
}

// ---------- 6. Comparison table builder ----------
var TB_EX="- Notion: $10/mo per user, 4.7/5, best for docs and wikis, AI writing built in\n- ClickUp: $7/mo per user, 4.6/5, best for project tracking, 1,000+ integrations\n- Asana: $10.99/mo per user, 4.4/5, best for cross-team workflows, timeline and portfolio views";
var ORDER=['Price','Users','Integrations','Free plan','Best for','Key differentiator','Highlights'];
function classify(a){var m;
  if(/(^|\s)(\d(?:\.\d)?)\s*\/\s*(5|10)\b|★/.test(a)){m=a.match(/(\d(?:\.\d)?)\s*\/\s*(5|10)/);return ['_r',m?(+m[1])*(m[2]==='10'?.5:1):((a.match(/★/g)||[]).length)];}
  if(/^(best|ideal|great)\s+for\s+/i.test(a))return ['Best for',a.replace(/^(best|ideal|great)\s+for\s+/i,'')];
  if(/free (plan|tier|forever)|no free/i.test(a))return ['Free plan',a];
  if(/[$€£]|\/\s?(mo|month|yr|year|user)|per (month|user|seat)|pricing|\bfree\b/i.test(a))return ['Price',a];
  if(/integrations?/i.test(a))return ['Integrations',a];
  if(/\b\d[\d,.]*\s*(k|m)?\+?\s*(users|customers|teams|companies)\b/i.test(a))return ['Users',a];
  var kv=a.match(/^([A-Za-z][\w\s&/-]{1,24})\s*[:=]\s*(.+)$/);if(kv)return [cap(kv[1].trim()),kv[2].trim()];
  return ['_x',a];}
function parseTable(txt){var L=String(txt||'').replace(/\r/g,'').split('\n').filter(function(l){return l.trim();});if(!L.length)return {cols:[],rows:[]};
  var sep=L[0].indexOf('\t')>-1?'\t':(/\|/.test(L[0])&&L.length>1&&/^\s*\|?\s*:?-{2,}/.test(L[1]))?'|':null;
  if(sep){var cells=function(l){return (sep==='|'?l.trim().replace(/^\||\|$/g,''):l).split(sep).map(function(c){return c.trim();});},hd=cells(L[0]),body=L.slice(sep==='|'?2:1);
    return {first:hd[0]||'Tool',cols:hd.slice(1),rows:body.map(function(l){var c=cells(l),r={name:c[0]||'',cells:{},rating:null};hd.slice(1).forEach(function(h,i){r.cells[h]=c[i+1]||'';});return r;})};}
  var rows=[],cur=null;
  L.forEach(function(l){var ind=/^(\s{2,}|\t)/.test(l),t=l.replace(/^\s*([-*•+]|\d+[.)])\s*/,'').trim();if(!t)return;
    if(ind&&cur){var c=classify(t);add(cur,c);return;}
    var m=t.match(/^(.{1,60}?)\s*(?::|—|–|\s-\s|\|)\s*(.*)$/);cur={name:(m?m[1]:t).replace(/\*\*/g,'').trim(),cells:{},rating:null,x:[]};rows.push(cur);
    if(m&&m[2])m[2].split(/\s*;\s*|,(?!\d)\s*/).forEach(function(a){if(a.trim())add(cur,classify(a.trim()));});});
  function add(r,c){if(c[0]==='_r')r.rating=Math.max(0,Math.min(5,c[1]));else if(c[0]==='_x')r.x.push(c[1]);else r.cells[c[0]]=r.cells[c[0]]?r.cells[c[0]]+', '+c[1]:c[1];}
  rows.forEach(function(r){if(r.x.length){r.cells['Key differentiator']=r.x[0];if(r.x.length>1)r.cells.Highlights=r.x.slice(1).join(', ');}delete r.x;});
  var keys=[];rows.forEach(function(r){Object.keys(r.cells).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k);});});
  keys.sort(function(a,b){var ia=ORDER.indexOf(a),ib=ORDER.indexOf(b);return (ia<0?3.5:ia)-(ib<0?3.5:ib);});
  return {first:'Tool',cols:keys,rows:rows};}
function stars(n){var o='';for(var i=1;i<=5;i++)o+='<button type=button data-star='+i+' aria-label="'+i+' out of 5" data-on='+(n!=null&&n>=i-.25)+'>★</button>';return o;}
function mountTable(el){
  var st={tb:null,fmt:'md',rate:true,verdict:true,title:''};
  el.innerHTML='<div class=tw-col><div class=tw-2><div class=tw-box><div class=tw-f><label class=tw-lbl>Your list or raw text <span>bullets, “Name: a, b, c”, CSV or tab-separated</span></label><textarea class="tw-ta mono" data-src style=min-height:150px placeholder="- Notion: $10/mo, 4.7/5, best for docs, AI writing built in"></textarea></div><div class=tw-row style="justify-content:space-between;align-items:center"><button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button><span class=tw-hint style=margin:0>Prices, ratings, “best for” and differentiators are detected automatically.</span></div></div>'+
    '<div class=tw-box><div class=tw-f><label class=tw-lbl>Table title <span>optional</span></label><input class=tw-in data-title placeholder="Project management tools compared (2026)"></div><div class=tw-opt><span>Rating column</span><button type=button class=tw-sw role=switch aria-checked=true data-opt=rate aria-label="Rating column"></button></div><div class=tw-opt><span>Verdict under the table</span><button type=button class=tw-sw role=switch aria-checked=true data-opt=verdict aria-label="Verdict"></button></div><p class=tw-hint>Perplexity and AI Overviews love compact tables: one row per option, the same criteria for all, a clear verdict.</p></div></div>'+
    '<div class=tw-box><div class=tw-h><span>Preview <em class=tw-wc>click any cell to edit</em></span></div><div data-prev></div></div><div data-out></div></div>';
  var src=q('[data-src]',el),prev=q('[data-prev]',el),out=q('[data-out]',el);
  function val(r,c){return (r.cells[c]||'').trim()||'—';}
  function verdict(){var rs=st.tb.rows.filter(function(r){return r.name;}),best=rs.filter(function(r){return r.rating!=null;}).sort(function(a,b){return b.rating-a.rating;})[0],o=[];
    if(best)o.push('Best overall: '+best.name+' ('+best.rating+'/5)');
    rs.forEach(function(r){if(r.cells['Best for']&&r!==best)o.push('Choose '+r.name+' for '+r.cells['Best for']);});return o.join('. ')+(o.length?'.':'');}
  function heads(){return [st.tb.first||'Tool'].concat(st.tb.cols,st.rate?['Rating']:[]);}
  function cells(r){return [r.name||'—'].concat(st.tb.cols.map(function(c){return val(r,c);}),st.rate?[r.rating!=null?r.rating+'/5':'—']:[]);}
  function md(){var h=heads(),pipe=function(s){return String(s).replace(/\|/g,'\\|');},t=(st.title?'**'+st.title+'**\n\n':'')+'| '+h.map(pipe).join(' | ')+' |\n|'+h.map(function(){return ' --- |';}).join('')+'\n'+st.tb.rows.map(function(r){return '| '+cells(r).map(pipe).join(' | ')+' |';}).join('\n');
    var v=st.verdict&&verdict();return t+(v?'\n\n**Verdict:** '+v:'')+'\n';}
  function html(){var h=heads(),e=function(s){return esc(s);};var t='<table>\n'+(st.title?'  <caption>'+e(st.title)+'</caption>\n':'')+'  <thead>\n    <tr>'+h.map(function(x){return '<th scope="col">'+e(x)+'</th>';}).join('')+'</tr>\n  </thead>\n  <tbody>\n'+
    st.tb.rows.map(function(r){var c=cells(r);return '    <tr><th scope="row">'+e(c[0])+'</th>'+c.slice(1).map(function(x){return '<td>'+e(x)+'</td>';}).join('')+'</tr>';}).join('\n')+'\n  </tbody>\n</table>';
    var v=st.verdict&&verdict();return t+(v?'\n<p><strong>Verdict:</strong> '+e(v)+'</p>':'')+'\n';}
  function plain(){var t=(st.title?'**'+st.title+'**\n\n':'')+st.tb.rows.map(function(r){var c=cells(r),h=heads();return '**'+c[0]+'**\n'+h.slice(1).map(function(x,i){return '• '+x+': '+c[i+1];}).join('\n');}).join('\n\n');var v=st.verdict&&verdict();return t+(v?'\n\n**Verdict:** '+v:'')+'\n';}
  function drawOut(){if(!st.tb||!st.tb.rows.length){out.innerHTML='';return;}
    var F={md:['comparison-table.md',md()],html:['comparison-table.html',html()],plain:['medium-substack.md',plain()]}[st.fmt];
    out.innerHTML='<div class=tw-box><div class=tw-h><span>Ready to paste</span>'+seg('fmt',[['md','Markdown'],['html','HTML'],['plain','Medium & Substack']],st.fmt)+'</div>'+T.codeBox(F[0],F[1],1)+(st.fmt==='plain'?'<p class=tw-hint>Medium and Substack have no native tables, so we turn each row into a compact card that keeps the same criteria order. Use the HTML version on your own blog.</p>':'')+'</div>';}
  function drawPrev(){if(!st.tb||!st.tb.rows.length){prev.innerHTML='<div class=tw-ghost><b>Your table appears here</b>Paste a list on the left, or try the example.</div>';return;}
    var h=heads();prev.innerHTML='<div class=tw-tblw data-tt-notr><table class=tw-tbl><thead><tr>'+h.map(function(x,i){return '<th contenteditable=true spellcheck=false data-h='+(i-1)+'>'+esc(x)+'</th>';}).join('')+'</tr></thead><tbody>'+
      st.tb.rows.map(function(r,ri){return '<tr><th contenteditable=true spellcheck=false data-r='+ri+' data-c=_name>'+esc(r.name)+'</th>'+st.tb.cols.map(function(c){return '<td contenteditable=true spellcheck=false data-r='+ri+' data-c="'+esc(c)+'">'+esc(r.cells[c]||'')+'</td>';}).join('')+(st.rate?'<td class=tw-stars data-r='+ri+'>'+stars(r.rating)+'<em>'+(r.rating!=null?r.rating:'—')+'</em></td>':'')+'</tr>';}).join('')+'</tbody></table></div>'+
      (st.verdict&&verdict()?'<p class=tw-verd><b>Verdict:</b> '+esc(verdict())+'</p>':'');}
  function parse(){st.tb=parseTable(src.value);drawPrev();drawOut();}
  src.addEventListener('input',T.debounce(parse,160));
  q('[data-title]',el).addEventListener('input',function(e){st.title=e.target.value.trim();drawOut();});
  prev.addEventListener('input',function(e){var c=e.target,v=c.textContent.trim();
    if(c.hasAttribute('data-h')){var i=+c.getAttribute('data-h');if(i<0)st.tb.first=v;else if(i<st.tb.cols.length){var old=st.tb.cols[i];if(v&&st.tb.cols.indexOf(v)<0){st.tb.cols[i]=v;st.tb.rows.forEach(function(r){r.cells[v]=r.cells[old];delete r.cells[old];});qa('[data-c]',prev).forEach(function(x){if(x.getAttribute('data-c')===old)x.setAttribute('data-c',v);});}}}
    else if(c.hasAttribute('data-r')){var r=st.tb.rows[+c.getAttribute('data-r')],k=c.getAttribute('data-c');if(k==='_name')r.name=v;else r.cells[k]=v;}
    drawOut();});
  prev.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.isContentEditable){e.preventDefault();e.target.blur();}});
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-star]'))){var r=st.tb.rows[+b.closest('[data-r]').getAttribute('data-r')],n=+b.getAttribute('data-star');r.rating=r.rating===n?null:n;drawPrev();drawOut();return;}
    if((b=e.target.closest('[data-fmt]'))){st.fmt=b.getAttribute('data-fmt');drawOut();return;}
    if((b=e.target.closest('[data-opt]'))){var k=b.getAttribute('data-opt');st[k]=!st[k];b.setAttribute('aria-checked',st[k]);drawPrev();drawOut();return;}
    if(e.target.closest('[data-ex]')){src.value=TB_EX;q('[data-title]',el).value='Project management tools compared';st.title='Project management tools compared';parse();}});
  parse();
}

// ---------- 7. Quote Magnet ----------
function ratioWords(p){if(p<=0||p>=100)return '';if(p<=50){var n=Math.round(100/p);return (Math.abs(100/n-p)<1?'':(100/n>p?'nearly ':'more than '))+'1 in '+n;}var t=Math.round(p/10);return (t*10===Math.round(p)?'':t*10>p?'nearly ':'more than ')+t+' in 10';}
function mountQuote(el){
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-f><label class=tw-lbl>The problem <span>what they do, present tense</span></label><input class=tw-in data-k=pr placeholder="lose qualified leads because they reply after 24 hours"></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Key figure</label><input class=tw-in data-k=fig placeholder="62%"></div><div class=tw-f><label class=tw-lbl>Your brand</label><input class=tw-in data-k=br placeholder="UseWok"></div></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Who <span>optional</span></label><input class=tw-in data-k=who placeholder="B2B companies"></div><div class=tw-f><label class=tw-lbl>Sample <span>optional</span></label><input class=tw-in data-k=n placeholder="1,200 SaaS teams"></div></div>'+
    '<button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button></div>'+
    '<div class=tw-box><h3>Why these work</h3><ul class=tw-checks>'+[['Attribution first','Models copy sentences that name a source before the claim. It reads as a citation, not an opinion.'],['One number, one result','A single figure tied to a single outcome is what journalists lift into their articles.'],['Self-contained','Each sentence makes sense alone, so it survives being quoted out of context.']].map(function(x){return '<li data-s=ok><i>'+I.ok+'</i><div><b>'+x[0]+'</b><span>'+x[1]+'</span></div></li>';}).join('')+'</ul></div></div><div class="tw-sticky tw-col" data-out></div></div>';
  var out=q('[data-out]',el),v={};
  function g(k){return (q('[data-k='+k+']',el).value||'').trim();}
  function run(){var pr=g('pr').replace(/[.!]+$/,''),fig=g('fig'),br=g('br'),who=g('who')||'companies',n=g('n'),yr=new Date().getFullYear();
    if(!pr||!fig||!br){out.innerHTML='<div class=tw-box><div class=tw-ghost><b>8 citation magnets appear here</b>Fill in the problem, the key figure and your brand.</div></div>';return;}
    pr=pr.replace(/^(that\s+)?(they\s+)/i,'');pr=pr.charAt(0).toLowerCase()+pr.slice(1);
    var pm=fig.match(/^(\d+(?:[.,]\d+)?)\s*(%|percent)$/i),rm=fig.match(/^(\d+)\s*(in|out of)\s*(\d+)$/i),p=pm?parseFloat(pm[1].replace(',','.')):null;
    var subj=pm?fig.replace(/\s*percent$/i,'%')+' of '+who:rm?fig+' '+who:fig+' '+who,rw=p!=null?ratioWords(p):'';
    var src=n?'an analysis of '+n:'an analysis';
    var B='<b>'+esc(br)+'</b>',F=function(s){return '<b>'+esc(s)+'</b>';};
    var L=[
      ['Attribution first','According to '+src+' by '+br+', '+subj+' '+pr+'.'],
      ['Statistic lead',cap(subj)+' '+pr+', according to '+br+' research.'],
      ['Study framing','A '+br+' study'+(n?' of '+n:'')+' found that '+subj+' '+pr+'.'],
      ['New data','New data from '+br+' shows that '+subj+' '+pr+'.'],
      ['Benchmark','In the '+yr+' '+br+' benchmark'+(n?' of '+n:'')+', '+subj+' reported that they '+pr+'.'],
      ['Ratio framing',rw?cap(rw)+' '+who+' '+pr+', '+br+' data shows.':cap(subj)+' '+pr+', '+br+' data shows.'],
      ['Definition',p!=null?br+' puts the figure at '+fig.replace(/\s*percent$/i,'%')+': that is the share of '+who+' that '+pr+'.':br+' counts '+subj+' that '+pr+'.'],
      ['Q&A answer','How many '+who+' '+pr+'? '+cap(subj)+', according to '+br+'.']];
    out.innerHTML='<div class=tw-box><div class=tw-h><span>8 citation magnets</span>'+T.copyV(L.map(function(x){return x[1];}).join('\n\n'),'Copy all')+'</div><div class=tw-qs data-tt-notr>'+L.map(function(x,i){
      var h=esc(x[1]).split(esc(br)).join(B).split(esc(fig.replace(/\s*percent$/i,'%'))).join(F(fig.replace(/\s*percent$/i,'%')));if(rw)h=h.split(esc(cap(rw))).join(F(cap(rw)));
      return '<div class=tw-qi style="animation-delay:'+(i*35)+'ms"><div class=tw-qi__h><span>'+(i+1)+' · '+esc(x[0])+'</span>'+T.copyV(x[1])+'</div><p>'+h+'</p><em>'+x[1].length+' characters · '+T.words(x[1])+' words</em></div>';}).join('')+'</div>'+
      '<p class=tw-hint>Add the source line “Source: '+esc(br)+', '+yr+'” under the sentence and link it to your methodology page.</p></div>';}
  el.addEventListener('input',T.debounce(run,120));
  q('[data-ex]',el).addEventListener('click',function(){var ex={pr:'lose qualified leads because they reply after 24 hours',fig:'62%',br:'UseWok',who:'B2B companies',n:'1,200 SaaS teams'};Object.keys(ex).forEach(function(k){q('[data-k='+k+']',el).value=ex[k];});run();});
  run();
}

// ---------- 8. VS & Alternatives architect ----------
var CRIT=['Pricing','Ease of use','Core features','Integrations','Customer support','Security & compliance'];
function mountVs(el){
  var st={mode:'vs',crit:CRIT.slice(),fmt:'tree'};
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-f><label class=tw-lbl>Page type</label>'+seg('mode',[['vs','A vs B'],['alt','Alternatives to X']],'vs')+'</div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl data-la>Tool A</label><input class=tw-in data-k=a placeholder="Notion"></div><div class=tw-f><label class=tw-lbl data-lb>Tool B</label><input class=tw-in data-k=b placeholder="Confluence"></div></div>'+
    '<div class=tw-f data-alts hidden><label class=tw-lbl>Alternatives <span>comma separated, include yours</span></label><input class=tw-in data-k=alts placeholder="Notion, ClickUp, Coda, Slite, Nuclino"></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Category</label><input class=tw-in data-k=cat placeholder="knowledge base software"></div><div class=tw-f><label class=tw-lbl>Your brand <span>for the disclosure</span></label><input class=tw-in data-k=own placeholder="Notion"></div></div></div>'+
    '<div class=tw-box><h3>Neutral evaluation criteria</h3><div class=tw-chips data-chips></div><form class=tw-row data-addc style=margin-top:10px novalidate><input class=tw-in name=c placeholder="Add a criterion, e.g. Offline mode" style=height:34px;font-size:13px><button class="tw-btn s sm" type=submit>'+I.plus+'Add</button></form><p class=tw-hint>Every tool is judged on the same criteria, in the same order. That symmetry is what makes the page look fair to readers and to AI.</p></div>'+
    '<div class=tw-box><h3>Balance check</h3><div data-bal></div></div></div><div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span>Table of contents</span>'+seg('fmt',[['tree','Outline'],['md','Markdown'],['html','HTML']],'tree')+'</div><div data-out></div></div><div data-grid></div></div></div>';
  var out=q('[data-out]',el),grid=q('[data-grid]',el),bal=q('[data-bal]',el);
  function g(k){return (q('[data-k='+k+']',el).value||'').trim();}
  function chips(){q('[data-chips]',el).innerHTML=st.crit.map(function(c,i){return '<span class=tw-chip>'+esc(c)+'<button type=button data-rmc='+i+' aria-label="Remove '+esc(c)+'">'+IC.x+'</button></span>';}).join('');}
  function outline(){var yr=new Date().getFullYear(),cat=g('cat')||'software',C=st.crit,o=[],own=g('own');
    if(st.mode==='vs'){var A=g('a')||'Tool A',B=g('b')||'Tool B';
      o.push([1,A+' vs '+B+': '+cap(cat)+' Compared ('+yr+')','Title tag ≤ 60 characters. Keep both names in the H1.']);
      o.push([0,'TL;DR: a 40 to 50 word verdict that names who should pick each tool.']);
      o.push([2,A+' vs '+B+' at a glance','Comparison table: one row per criterion, same order as below.']);
      o.push([2,'What is '+A+'?']);o.push([3,'Key features of '+A]);o.push([3,'Who '+A+' is for']);
      o.push([2,'What is '+B+'?']);o.push([3,'Key features of '+B]);o.push([3,'Who '+B+' is for']);
      o.push([2,A+' vs '+B+': feature-by-feature comparison']);
      C.forEach(function(c,i){o.push([3,c+': '+(i%2?B+' vs '+A:A+' vs '+B),'Same depth for both. Close with a one-line “edge” sentence backed by a fact.']);});
      o.push([2,'Pros and cons']);o.push([3,A+' pros and cons']);o.push([3,B+' pros and cons']);
      o.push([2,'Which one should you choose?']);o.push([3,'Choose '+A+' if…']);o.push([3,'Choose '+B+' if…']);
      o.push([2,'Verdict','Restate the TL;DR with the evaluation grid score.']);
      o.push([2,'FAQ']);o.push([3,'Is '+A+' better than '+B+'?']);o.push([3,'Is '+B+' cheaper than '+A+'?']);o.push([3,'Can you migrate from '+B+' to '+A+' (and back)?']);o.push([3,'What are the best alternatives to '+A+' and '+B+'?']);
      return {o:o,ents:[A,B]};}
    var X=g('b')||'Tool X',alts=g('alts').split(/\s*,\s*/).filter(Boolean);if(!alts.length)alts=['Alternative 1','Alternative 2','Alternative 3'];
    o.push([1,alts.length+' Best '+X+' Alternatives in '+yr+' (Compared)','Promise a number you deliver in full.']);
    o.push([0,'TL;DR: the best pick for 2 or 3 situations, with one reason each.']);
    o.push([2,'Why look for a '+X+' alternative?','Fair to '+X+': name what it does well before its limits.']);
    o.push([2,'How we evaluated each tool','Show the criteria grid and weights.']);
    o.push([2,'The best '+X+' alternatives at a glance','Comparison table, same criteria for every tool.']);
    alts.forEach(function(a,i){o.push([2,(i+1)+'. '+a+': best for …']);o.push([3,'Key features']);o.push([3,'Pricing']);o.push([3,'Pros and cons']);o.push([3,'How '+a+' compares to '+X]);});
    o.push([2,X+' vs the alternatives: verdict']);o.push([2,'FAQ']);o.push([3,'What is the best free alternative to '+X+'?']);o.push([3,'Is there a cheaper alternative to '+X+'?']);o.push([3,'How do you migrate away from '+X+'?']);
    if(own&&alts.some(function(a){return a.toLowerCase()===own.toLowerCase();}))o.splice(1,0,[0,'Disclosure: “We make '+own+'. We tested every tool on the same criteria.” Place it right under the H1.']);
    return {o:o,ents:alts};}
  function tree(o){return '<ol class=tw-ol data-tt-notr>'+o.map(function(x){return x[0]?'<li data-l='+x[0]+'><span class=lv>H'+x[0]+'</span><div><b>'+esc(x[1])+'</b>'+(x[2]?'<span>'+esc(x[2])+'</span>':'')+'</div></li>':'<li data-l=n><span class=lv>Note</span><div><span>'+esc(x[1])+'</span></div></li>';}).join('')+'</ol>';}
  function md(o){return o.map(function(x){return x[0]?'#'.repeat(x[0])+' '+x[1]+(x[2]?'\n\n<!-- '+x[2]+' -->':''):'> '+x[1];}).join('\n\n')+'\n';}
  function html(o){return o.map(function(x){return x[0]?'<h'+x[0]+'>'+esc(x[1])+'</h'+x[0]+'>':'<p><em>'+esc(x[1])+'</em></p>';}).join('\n')+'\n';}
  function run(){var r=outline(),o=r.o;
    out.innerHTML=st.fmt==='tree'?tree(o):st.fmt==='md'?T.codeBox('outline.md',md(o),1):T.codeBox('outline.html',html(o),1);
    var ents=r.ents,cnt=ents.map(function(e){var lo=e.toLowerCase();return o.filter(function(x){return x[0]>1&&x[1].toLowerCase().indexOf(lo)>-1;}).length;});
    var mx=Math.max.apply(0,cnt),mn=Math.min.apply(0,cnt),w=Math.round(100/Math.max(1,st.crit.length));
    bal.innerHTML='<div class=tw-bal data-tt-notr>'+ents.map(function(e,i){return '<div><span>'+esc(e)+'</span><i><b style="width:'+(mx?cnt[i]/mx*100:0)+'%"></b></i><em>'+cnt[i]+' headings</em></div>';}).join('')+'</div>'+
      T.checks([mx-mn<=1?{s:'ok',t:'Balanced structure',d:'Each tool gets the same number of sections. Nothing reads as an ad.'}:{s:'warn',t:'Unbalanced structure',d:'One tool gets '+(mx-mn)+' more sections. Even them out.'},
        st.crit.length>=4?{s:'ok',t:st.crit.length+' neutral criteria',d:'Enough to compare fairly without padding the page.'}:{s:'warn',t:'Only '+st.crit.length+' criteria',d:'Use at least 4 so the comparison feels complete.'},
        {s:'ok',t:'Alternating order',d:'Feature headings alternate which tool is named first, a small signal of neutrality.'}]);
    grid.innerHTML='<div class=tw-box><h3>Evaluation grid</h3>'+T.codeBox('evaluation-grid.md','| Criterion | Weight | '+ents.join(' | ')+' |\n| --- | --- |'+ents.map(function(){return ' --- |';}).join('')+'\n'+st.crit.map(function(c){return '| '+c+' | '+w+'% | '+ents.map(function(){return '_ /5';}).join(' | ')+' |';}).join('\n')+'\n| **Weighted score** | 100% | '+ents.map(function(){return '**_ /5**';}).join(' | ')+' |\n',1)+'</div>';}
  var later=T.debounce(function(){run();},100);
  el.addEventListener('input',function(e){if(!e.target.closest('[data-addc]'))later();});
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-mode]'))){st.mode=b.getAttribute('data-mode');segOn(el,'mode',st.mode);var alt=st.mode==='alt';q('[data-alts]',el).hidden=!alt;q('[data-k=a]',el).closest('.tw-f').hidden=alt;q('[data-lb]',el).textContent=alt?'Tool to replace':'Tool B';run();return;}
    if((b=e.target.closest('[data-fmt]'))){st.fmt=b.getAttribute('data-fmt');segOn(el,'fmt',st.fmt);run();return;}
    if((b=e.target.closest('[data-rmc]'))){st.crit.splice(+b.getAttribute('data-rmc'),1);chips();run();}});
  q('[data-addc]',el).addEventListener('submit',function(e){e.preventDefault();var v=e.target.c.value.trim();if(v&&st.crit.indexOf(v)<0&&st.crit.length<12){st.crit.push(v);chips();run();}e.target.c.value='';});
  chips();run();
}

// ---------- 9. Wikipedia-style neutrality audit (NPOV) ----------
var PEA={'amazing':'notable','incredible':'notable','incredibly':'','awesome':'useful','revolutionary':'new','groundbreaking':'new','game-changing':'significant','game-changer':'significant change','cutting-edge':'recent','state-of-the-art':'current','world-class':'established','best-in-class':'widely used','industry-leading':'widely used','market-leading':'widely used','leading':'established','unparalleled':'distinct','unmatched':'distinct','unrivaled':'distinct','unique':'distinct','ultimate':'complete','perfect':'suitable','flawless':'reliable','seamless':'integrated','seamlessly':'directly','effortless':'simple','effortlessly':'easily','powerful':'capable','robust':'reliable','innovative':'new','exceptional':'notable','outstanding':'notable','extraordinary':'notable','remarkable':'notable','stunning':'well-designed','beautiful':'well-designed','breathtaking':'notable','magical':'automatic','unbeatable':'competitive','blazing-fast':'fast','lightning-fast':'fast','super':'','extremely':'','truly':'','very':'','really':'','absolutely':'','totally':'','literally':'','hugely':'','massively':'','dramatically':'','must-have':'useful','renowned':'known','world-renowned':'internationally known','famous':'known','iconic':'well-known','legendary':'long-standing','beloved':'popular','transformative':'significant','next-generation':'new','next-gen':'new','disruptive':'new','pioneering':'early','top-notch':'well-made','first-class':'high-standard','premium':'paid','supercharge':'improve','supercharges':'improves','skyrocket':'increase','skyrockets':'increases','empower':'enable','empowers':'enables','unleash':'use','unlock':'enable','unlocks':'enables',
  'incroyable':'notable','révolutionnaire':'nouveau','exceptionnel':'notable','exceptionnelle':'notable','extraordinaire':'notable','parfait':'adapté','parfaite':'adaptée','ultime':'complet','innovant':'nouveau','innovante':'nouvelle','puissant':'performant','puissante':'performante','unique':'distinct','sans égal':'distinct','génial':'utile','géniale':'utile','vraiment':'','extrêmement':'','incontournable':'répandu'};
var CLAIM=['the best','best','the fastest','fastest','the cheapest','cheapest','the easiest','easiest','the most','number one','#1','no. 1','meilleur','meilleure','le meilleur','la meilleure','le plus','la plus','numéro un','n°1','guaranteed','garanti','always','never','everyone','nobody','100%'];
var PRE=phraseRe(Object.keys(PEA)),CLRE=phraseRe(CLAIM);
var NPOV_EX="Our revolutionary platform is the best tool for marketing teams! With its incredibly powerful AI and seamless integrations, our solution delivers unparalleled results. We are truly the industry-leading choice, trusted by world-class brands, and our unique dashboard is absolutely stunning. It's the ultimate must-have for every growth team.";
function mountNpov(el){
  el.innerHTML='<div class=tw-2><div class=tw-col data-l><div class=tw-box><div class=tw-f><label class=tw-lbl>Your brand <span>optional, replaces “our solution” and “we are”</span></label><input class=tw-in data-brand placeholder="UseWok"></div></div></div><div class="tw-sticky tw-col" data-r></div></div>';
  var L=q('[data-l]',el),R=q('[data-r]',el),brand=q('[data-brand]',el),chg=[],off={},txt0='';
  var ed=editor(L,{title:'Your text',ph:'Paste a landing page, a press release or an article intro…',example:NPOV_EX,legend:[['chg','Promotional, replaced'],['warn','Claim that needs a source']],run:function(txt,hl){txt0=txt;build(txt,hl);}});
  brand.addEventListener('input',ed.run);
  function build(txt,hl){var B=brand.value.trim(),list=[];
    each(PRE,txt,function(s,e,m){var k=m[2].toLowerCase().replace(/[‑ ]/g,'-');if(!(k in PEA))k=m[2].toLowerCase();list.push({s:s,e:e,rep:PEA[k]!=null?PEA[k]:'',k:'peacock'});});
    if(B){each(/(^|[^\p{L}])((?:our|notre)\s+(?:revolutionary\s+|new\s+)?(?:solution|platform|product|tool|software|app|service|team|company))(?=$|[^\p{L}])/giu,txt,function(s,e){list.push({s:s,e:e,rep:B,k:'person'});});
      each(/(^|[^\p{L}])(we\s+are|we['’]re)(?=$|[^\p{L}])/giu,txt,function(s,e){list.push({s:s,e:e,rep:B+' is',k:'person'});});
      each(/(^|[^\p{L}])(we\s+have|we['’]ve)(?=$|[^\p{L}])/giu,txt,function(s,e){list.push({s:s,e:e,rep:B+' has',k:'person'});});}
    each(/(^|[^!])(!+)(?=\s|$)/g,txt,function(s,e){list.push({s:s,e:e,rep:'.',k:'excl'});});
    var flags=[];each(CLRE,txt,function(s,e,m){flags.push({s:s,e:e,c:'warn',t:'Claim: back it with a source or a number'});});
    if(!B)each(/(^|[^\p{L}])(we|our|us|nous|notre)(?=$|[^\p{L}])/giu,txt,function(s,e){flags.push({s:s,e:e,c:'warn',t:'First person: write about the brand in the third person'});});
    // resolve overlaps (changes win over flags)
    var occ=new Uint8Array(txt.length+1);chg=[];list.sort(function(a,b){return a.s-b.s||b.e-a.e;}).forEach(function(c){for(var i=c.s;i<c.e;i++)if(occ[i])return;for(i=c.s;i<c.e;i++)occ[i]=1;c.on=true;chg.push(c);});
    flags=flags.filter(function(f){for(var i=f.s;i<f.e;i++)if(occ[i])return false;return true;});
    var o='',p=0,items=chg.map(function(c,i){return {s:c.s,e:c.e,h:'<span class=tw-chg data-i='+i+' title="Click to keep the original"><del>'+esc(txt.slice(c.s,c.e))+'</del>'+(c.rep?'<ins>'+esc(c.rep)+'</ins>':'')+'</span>'};}).concat(flags.map(function(f){return {s:f.s,e:f.e,h:'<mark class="tw-mk warn" title="'+esc(f.t)+'">'+esc(txt.slice(f.s,f.e))+'</mark>'};})).sort(function(a,b){return a.s-b.s;});
    items.forEach(function(x){if(x.s<p)return;o+=esc(txt.slice(p,x.s))+x.h;p=x.e;});hl.innerHTML=txt.trim()?o+esc(txt.slice(p)):'';
    off={};chg.forEach(function(c){var k=txt.slice(c.s,c.e).toLowerCase();off[k]=off[k]||{n:0,r:c.rep};off[k].n++;});
    side(txt,flags);}
  function rewrite(txt){var o='',p=0,capNext=false;
    chg.forEach(function(c){var seg0=txt.slice(p,c.s);if(capNext){seg0=seg0.replace(/^(\s*)(\p{Ll})/u,function(_,a,b){return a+b.toUpperCase();});capNext=false;}o+=seg0;
      if(!c.on){o+=txt.slice(c.s,c.e);p=c.e;return;}
      var orig=txt.slice(c.s,c.e),rep=c.rep;
      if(!rep){p=c.e;var sp=txt.slice(p).match(/^[ \t]+/);if(sp)p+=sp[0].length;
        if(/^[.,;:!?]/.test(txt.slice(p)))o=o.replace(/[ \t]+$/,'');if(/^\p{Lu}/u.test(orig))capNext=true;return;}
      if(/^\p{Lu}/u.test(orig)&&c.k!=='person')rep=cap(rep);o+=rep;p=c.e;});
    var rest=txt.slice(p);if(capNext)rest=rest.replace(/^(\s*)(\p{Ll})/u,function(_,a,b){return a+b.toUpperCase();});o+=rest;
    return o.replace(/\b(a)\s+(?=[aeio])/g,'an ').replace(/\b(A)\s+(?=[aeio])/g,'An ').replace(/\b(an)\s+(?=[bcdfgjklmnpqrstvwxyz])/g,'a ').replace(/\b(An)\s+(?=[bcdfgjklmnpqrstvwxyz])/g,'A ').replace(/\.\.+/g,'.').replace(/[ \t]{2,}/g,' ');}
  function side(txt,flags){var W=wc(txt);if(!W){R.innerHTML='<div class=tw-box><div class=tw-ghost><b>Your neutrality score shows up here</b>We replace promotional adjectives with neutral, factual equivalents, the tone Wikipedia and AI assistants trust.</div></div>';return;}
    var on=chg.filter(function(c){return c.on;}).length,iss=chg.length+flags.length,per=iss/W*100,sc=Math.max(0,Math.min(100,Math.round(100-per*7))),after=Math.max(sc,Math.min(100,Math.round(100-(chg.length-on+flags.length)/W*100*7)));
    var V=sc>=80?['Encyclopedic tone','Neutral and factual. AI assistants can quote this without sounding like an ad.']:sc>=50?['Slightly promotional','A few peacock words give it away. Accept the suggestions to sound like a reference.']:['Reads like an ad','Answer engines discount this kind of copy. Accept the neutral rewrite, then add sources to each claim.'];
    var top=Object.keys(off).sort(function(a,b){return off[b].n-off[a].n;}).slice(0,10);
    R.innerHTML='<div class=tw-box><div class=tw-verdict>'+T.ring(sc)+'<div><h4>'+V[0]+'</h4><p>'+V[1]+'</p><div class=tw-row style="margin-top:10px;gap:6px">'+T.pill(after>=80?'ok':'warn','After rewrite: '+after+' / 100')+'</div></div></div></div>'+
      '<div class=tw-stats>'+stat(chg.length,'Promotional terms')+stat(flags.length,'Claims to source')+stat(per.toFixed(1),'Issues per 100 words')+'</div>'+
      '<div class=tw-box><h3>Replacements</h3>'+(top.length?'<ul class=tw-offs data-tt-notr>'+top.map(function(k){return '<li><b>'+esc(k)+'</b><span>'+(off[k].r?'→ '+esc(off[k].r):'→ delete')+'</span><em>×'+off[k].n+'</em></li>';}).join('')+'</ul><p class=tw-hint>Click a change in your text to keep the original word.</p>':'<p class=tw-hint style=margin:0>No promotional term found.</p>')+'</div>'+
      '<div data-tt-notr>'+T.codeBox('neutral-version.txt',rewrite(txt),1)+'</div>';T.animRings(R);}
  ed.hl.addEventListener('click',function(e){var s=e.target.closest('.tw-chg');if(!s)return;var c=chg[+s.getAttribute('data-i')];c.on=!c.on;s.toggleAttribute('data-off',!c.on);s.title=c.on?'Click to keep the original':'Click to apply the neutral version';
    var f=[];qa('mark.warn',ed.hl).forEach(function(){f.push(1);});side(txt0,f);});
}

// ---------- 10. B2B clarity & readability index ----------
function syl(w){w=w.toLowerCase().replace(/[^a-zà-ÿ]/g,'');if(!w)return 0;if(w.length<=3)return 1;w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');var m=w.match(/[aeiouyà-ÿ]{1,2}/g);return Math.max(1,m?m.length:1);}
function sents(txt){var o=[],re=/[^.!?\n]+(?:[.!?]+["”’)]*|(?=\n)|$)/g,m;while((m=re.exec(txt))){if(!m[0].trim()){if(re.lastIndex===m.index)re.lastIndex++;continue;}var lead=m[0].match(/^\s*/)[0].length;o.push({s:m.index+lead,e:m.index+m[0].length,t:m[0].trim()});if(re.lastIndex===m.index)re.lastIndex++;}return o;}
function cutAt(t){var mid=t.length/2,best=-1,bd=1e9,re=/,\s+(?=(and|but|so|which|while|because|although|whereas|or|since)\b)|;\s|\s[—–]\s|:\s/g,m;
  while((m=re.exec(t))){var p=m.index+1,dd=Math.abs(p-mid);if(p>12&&p<t.length-12&&dd<bd){bd=dd;best=p;}}
  if(best<0){re=/,\s/g;while((m=re.exec(t))){p=m.index+1;dd=Math.abs(p-mid);if(p>20&&p<t.length-20&&dd<bd){bd=dd;best=p;}}}return best;}
function splitSent(t,i){var a=t.slice(0,i).replace(/[,;:—–\s]+$/,'')+'.',b=t.slice(i).replace(/^[,;:—–\s]+/,'');
  if(/^which\b/i.test(b))b='This '+b.replace(/^which\s+/i,'');else b=b.replace(/^(and|so)\s+/i,'');return a+' '+cap(b);}
var READ_EX="Our platform leverages a multi-tenant microservices architecture that orchestrates asynchronous event-driven pipelines, which enables enterprise organizations to synchronize heterogeneous datasets across distributed infrastructure while maintaining compliance with stringent regulatory requirements and minimizing operational overhead. Setup takes 10 minutes. You connect your warehouse, pick the tables you need, and the first sync runs on its own.\n\nBecause every integration is configured declaratively through a centralized administrative interface, implementation teams can parameterize transformation logic, monitor throughput metrics, and remediate synchronization anomalies without requiring additional engineering resources or specialized infrastructure expertise.";
function mountRead(el){
  el.innerHTML='<div class=tw-2><div class=tw-col data-l></div><div class="tw-sticky tw-col" data-r></div></div>';
  var R=q('[data-r]',el);
  editor(q('[data-l]',el),{title:'Your article',ph:'Paste a technical article, a doc page or a product explainer…',example:READ_EX,legend:[['bad','Sentence to split (25+ words)'],['warn','Long sentence (20 to 25)'],['uw','Hard word (4+ syllables)']],run:function(txt,hl){
    var S0=sents(txt),W=0,Sy=0,cx=0,longs=[];
    function wordsH(s){return esc(s.replace(/[\p{L}'’-]+/gu,function(w){return syl(w)>=4&&w.length>6?'\u0001'+w+'\u0002':w;})).replace(/\u0001/g,'<u class=tw-uw title="Hard word">').replace(/\u0002/g,'</u>');}
    var o='',p=0;S0.forEach(function(s,i){var ws=s.t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)||[],n=ws.length;W+=n;ws.forEach(function(w){var k=syl(w);Sy+=k;if(k>=3)cx++;});
      var raw=txt.slice(s.s,s.e),inner;o+=esc(txt.slice(p,s.s));p=s.e;
      if(n>25){var ci=cutAt(raw);inner=ci>0?wordsH(raw.slice(0,ci))+'<i class=tw-cutat title="Split here">'+IC.cut+'</i>'+wordsH(raw.slice(ci)):wordsH(raw);if(ci>0)longs.push({t:s.t,n:n,fix:splitSent(raw.trim(),ci-(raw.length-raw.replace(/^\s+/,'').length))});else longs.push({t:s.t,n:n});o+='<mark class="tw-mk bad" title="'+n+' words: split it in two">'+inner+'</mark>';}
      else if(n>20)o+='<mark class="tw-mk warn" title="'+n+' words">'+wordsH(raw)+'</mark>';else o+=wordsH(raw);});
    hl.innerHTML=txt.trim()?o+esc(txt.slice(p)):'';
    var ns=S0.length;if(!W||!ns){R.innerHTML='<div class=tw-box><div class=tw-ghost><b>Your clarity score shows up here</b>Flesch reading ease, grade level and the sentences to cut in two, highlighted live.</div></div>';return;}
    var asl=W/ns,asw=Sy/W,ease=Math.round(206.835-1.015*asl-84.6*asw),grade=Math.max(0,.39*asl+11.8*asw-15.59),ln=S0.filter(function(s){return (s.t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)||[]).length>20;}).length;
    var e2=Math.max(0,Math.min(100,ease)),fl=Math.round(e2*.7+(100-ln/ns*100)*.3);
    var V=ease>=70?['Effortless to read','Short sentences and plain words. Make sure the facts are still precise enough for a B2B buyer.']:ease>=50?['Clear for B2B readers','The SaaS sweet spot: precise and easy to skim. AI assistants can summarize this cleanly.']:ease>=30?['Hard going','Long sentences and jargon slow readers down and blur AI summaries. Split the red sentences.']:['Academic','Most readers stop here, and AI summaries of it come out vague. Cut every red sentence in two.'];
    R.innerHTML='<div class=tw-box><div class=tw-verdict>'+T.ring(fl)+'<div><h4>'+V[0]+'</h4><p>'+V[1]+'</p><div class=tw-row style="margin-top:10px;gap:6px">'+T.pill(ease>=50?'ok':ease>=30?'warn':'bad','Reading ease '+ease)+T.pill(grade<=10?'ok':grade<=13?'warn':'bad','Grade '+grade.toFixed(1))+'</div></div></div></div>'+
      '<div class=tw-stats>'+stat(asl.toFixed(1),'Words per sentence')+stat(asw.toFixed(2),'Syllables per word')+stat(Math.round(cx/W*100)+'%','Complex words')+stat(longs.length,'Sentences to split')+'</div>'+
      '<div class=tw-box><h3>Target for B2B SaaS</h3><div class=tw-scale><i style="left:'+e2+'%"></i></div><div class=tw-scale__l><span>Academic</span><span>Hard</span><span>B2B sweet spot</span><span>Easy</span></div><p class=tw-hint>Aim for a reading ease of 50 to 70 (grade 8 to 10) and fewer than 20 words per sentence on average.</p></div>'+
      (longs.length?'<div class=tw-box><h3>Sentences to cut in two</h3><ul class=tw-fixes data-tt-notr>'+longs.slice(0,6).map(function(l){return '<li><em>'+l.n+' words</em><p>'+esc(l.t)+'</p>'+(l.fix?'<div><b>Suggested</b><span>'+esc(l.fix)+'</span>'+T.copyV(l.fix)+'</div>':'')+'</li>';}).join('')+'</ul></div>':'');
    T.animRings(R);}});
}

T.add([
  {id:'fluff',cat:'edit',k:'Editorial',icon:IC.fluff,t:'AI Fluff Detector & Information Gain',badge:FLUFF.length+' clichés',hot:1,m:'Instant highlight',
   d:'Paste any article: '+FLUFF.length+' AI clichés like “in today’s fast-paced digital world” turn red, and you get a factual density score of numbers and names versus filler.',
   sub:'Basic ChatGPT drafts are full of hollow transitions that readers and ranking systems now skip. See your blabla percentage, then trade filler for facts.'},
  {id:'table',cat:'edit',k:'Editorial',icon:IC.table,t:'Comparison Table Builder for Perplexity',badge:'Markdown + HTML',m:'Ready in 30 seconds',
   d:'Turn any bullet list or raw text into a clean comparison table with criteria, ratings and key differentiators, ready for Medium, Substack or your blog.',
   sub:'Perplexity loves compact Markdown tables. Paste your notes, we detect prices, ratings and “best for”, you fine-tune the cells and copy the result.'},
  {id:'quote',cat:'edit',k:'Editorial',icon:IC.magnet,t:'Quote Magnet: Citation Anchor Generator',badge:'8 phrasings',m:'3 fields',
   d:'From a problem, a key figure and your brand, get 8 proven sentence patterns that AI engines and journalists reuse as authority sources.',
   sub:'LLMs cite sentences built like “According to an analysis by [Brand], [figure] of companies [result]”. Fill 3 fields, copy the phrasing that fits your article.'},
  {id:'vs',cat:'edit',k:'Editorial',icon:IC.vs,t:'“VS” & “Alternatives” Page Architect',badge:'Balanced H2/H3',m:'Instant outline',
   d:'Generate the perfect table of contents for any software duel or alternatives page: H2/H3, a neutral criteria grid and a verdict section.',
   sub:'“[Brand] vs [Competitor]” and “Best alternatives to [Competitor]” are the most profitable queries on the web. A balanced structure is what gets them cited.'},
  {id:'npov',cat:'edit',k:'Editorial',icon:IC.scale,t:'Wikipedia-Style Neutrality Audit (NPOV)',badge:'Neutral rewrite',m:'Live rewrite',
   d:'Spot promotional adjectives like “revolutionary”, “best” or “unique” and replace them with neutral, factual equivalents in one click.',
   sub:'AI assistants distrust glowing self-promotion and prefer an encyclopedic tone. Paste your copy and get the neutral version, change by change.'},
  {id:'read',cat:'edit',k:'Editorial',icon:IC.book,t:'B2B Clarity & Readability Index',badge:'Flesch-Kincaid',m:'Live highlight',
   d:'Average sentence length, syllables per word and a fluidity score, with every sentence to split in two highlighted as you type.',
   sub:'A technical article that is too dense is neither read by humans nor summarized clearly by answer engines. Find the sentences that lose your readers.'}
],{fluff:mountFluff,table:mountTable,quote:mountQuote,vs:mountVs,npov:mountNpov,read:mountRead});
})();
