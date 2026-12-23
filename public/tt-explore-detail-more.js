(function(){
// Explorer detail page: the five Explorer tabs, seen from one prompt (Verbatim, Sentiment, Strengths, Markets),
// built with the same cards as the Overview so every section reads as one page.
function V(){return window.ttPdViews;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var I={quote:S('<path d="M3.75 5.25h4v4c0 2.75-1.25 4.25-3.5 5M10.25 5.25h4v4c0 2.75-1.25 4.25-3.5 5"/>'),smile:S('<circle cx="9" cy="9" r="6.75"/><path d="M6.25 10.5a3.4 3.4 0 0 0 5.5 0M6.75 7.25h.01M11.25 7.25h.01"/>'),
  scale:S('<path d="M9 2.25v13.5M3.75 5.25h10.5M3.75 5.25l-2 5a2.6 2.6 0 0 0 4 0zM14.25 5.25l-2 5a2.6 2.6 0 0 0 4 0zM6 15.75h6"/>'),globe:S('<circle cx="9" cy="9" r="6.75"/><path d="M2.25 9h13.5M9 2.25a10.5 10.5 0 0 1 0 13.5M9 2.25a10.5 10.5 0 0 0 0 13.5"/>'),
  bulb:S('<path d="M6.75 13.5h4.5M7.5 15.75h3M9 2.25a4.5 4.5 0 0 0-2.7 8.1c.5.45.83 1.05.83 1.65h3.74c0-.6.33-1.2.83-1.65A4.5 4.5 0 0 0 9 2.25z"/>')};
function head(ic,t,hint){return '<div class=tt-pd-ch><span class=tt-pd-ttl>'+ic+'<span role=heading aria-level=2>'+esc(t)+'</span></span>'+(hint?'<span class=tt-pd-hint>'+hint+'</span>':'')+'</div>';}
function card(cls,inner){return '<section class="tt-pd-card '+(cls||'')+'">'+inner+'</section>';}
function hl(D,t){return esc(t).split(esc(D.brand)).join('<mark class=tt-pd-me>'+esc(D.brand)+'</mark>');}
function mName(D,k){var m=D.models.filter(function(m){return m.k===k;})[0];return m?m.n:k;}
function pile(ks){return '<span class=tt-pd-pile>'+ks.map(function(k){return '<img src="/models/'+k+'.png" data-m="'+k+'" alt="">';}).join('')+'</span>';}

// ---------- shared pieces, after the workspace's own chart components ----------
// a row of KPI tabs, like the "Historic" card header: a colour dot, a label, a big number, a hint
function kpis(a){return '<div class=tt-mx-kp>'+a.map(function(k,i){return '<div class=tt-mx-k style="--i:'+i+';--c:'+k[3]+'"><span class=tt-mx-k__l><i></i>'+esc(k[0])+'</span><b>'+k[1]+'</b><em>'+k[2]+'</em></div>';}).join('')+'</div>';}
// a donut with its total in the middle and a legend beside it
function donut(parts,mid,sub){var R=56,C=2*Math.PI*R,o=0,g=1.2;
  var arcs=parts.map(function(s,i){var L=Math.max(0,s[1]/100*C-g),a='<circle cx=70 cy=70 r='+R+' fill=none stroke="'+s[2]+'" stroke-width=16 stroke-dasharray="'+L.toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-o).toFixed(1)+'" style="--L:'+L.toFixed(1)+';--i:'+i+'"></circle>';o+=s[1]/100*C;return a;}).join('');
  return '<div class=tt-mx-dn><div class=tt-mx-dn__c><svg viewBox="0 0 140 140" role=img aria-label="'+esc(parts.map(function(s){return s[0]+' '+s[1]+'%';}).join(', '))+'"><circle cx=70 cy=70 r='+R+' fill=none stroke=var(--muted) stroke-width=16></circle>'+arcs+'</svg>'+
    '<span><b>'+mid+'</b><em>'+esc(sub)+'</em></span></div><div class=tt-mx-lg>'+parts.map(function(s){return '<span><i style="background:'+s[2]+'"></i><em>'+esc(s[0])+'</em><b>'+s[1]+'%</b></span>';}).join('')+'</div></div>';}
// rows whose background fills to their share, like "Targeting Mix"
function fills(rows){return '<div class=tt-mx-fl>'+rows.map(function(r,i){return '<div class=tt-mx-f style="--i:'+i+'"><span class=tt-mx-f__b style="width:'+r[2]+'%;background:'+(r[4]||'var(--muted)')+'"></span>'+(r[0]||'')+'<span class=tt-mx-f__t>'+r[1]+'</span><span class=tt-mx-f__v>'+r[3]+'</span></div>';}).join('')+'</div>';}
var C1='var(--pd-c1)',CN='color-mix(in oklch,var(--pd-c1) 32%,var(--muted))',CR='#e5a23a';
function sign(v){if(v==null)return '—';return (v>=0?'+':'−')+Math.abs(v);}

// ---------- Verbatim: what each assistant says about you for this exact prompt ----------
// "13 Oct · 15:25", in the visitor's own time zone
function fmtAt(iso){var t=new Date(iso);if(isNaN(t))return '';return t.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' · '+t.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
function fmtDay(iso){var t=new Date(iso);return isNaN(t)?'':t.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
function verbatim(D,p){if(D.real){var quotes=D.quotes.filter(function(q){return q.p.id===p.id;}).sort(function(a,b){return (b.n||1)-(a.n||1)||String(b.at).localeCompare(String(a.at));}),said=quotes.reduce(function(s,q){return s+(q.n||1);},0);
  if(!quotes.length)return card('tt-pd-wide',head(I.quote,'What AI says, word for word','No quote yet')+'<p class=tt-pd-note>No assistant has described you in its own words for this prompt yet. Quotes appear here as soon as an answer names you.</p>');
  var TN={pos:'Positive',neu:'Neutral',res:'Reserved'},tone=function(t){return quotes.filter(function(q){return q.tone===t;}).reduce(function(s,q){return s+(q.n||1);},0);},
    who={};quotes.forEach(function(q){(q.ms||[q.m]).forEach(function(k){who[k]=1;});});
  // the quote is the headline of each entry; who said it, its tone and when sit quietly under it
  return kpis([['Quotes',String(quotes.length),'distinct sentences',C1],['Said',said+'×','across every run','var(--pd-c2)'],['Positive',Math.round(tone('pos')/(said||1)*100)+'%',tone('res')?tone('res')+' reserved':'none reserved','var(--pd-c3)'],['Assistants',String(Object.keys(who).length),'describe you here','var(--pd-c4)']])+
    card('tt-pd-wide',head(I.quote,'What AI says, word for word','Newest and most repeated first')+'<ol class=tt-vb>'+quotes.map(function(q,i){var ms=q.ms||[q.m];
    return '<li style="--i:'+i+'" class=tt-vb__i data-t='+q.tone+' data-k="'+q.m+'" tabindex=0 role=button aria-label="Read '+esc(mName(D,q.m))+'’s answer"><p class=tt-vb__q>'+hl(D,q.t)+'</p>'+
      '<div class=tt-vb__m><span class=tt-vb__by>'+ms.slice(0,5).map(function(k){return '<span title="'+esc(mName(D,k))+'">'+V().mlogo(k)+'</span>';}).join('')+'</span>'+
      '<span class=tt-mx-tone data-t='+q.tone+'>'+TN[q.tone]+'</span><span class=tt-vb__at>'+esc(fmtDay(q.at))+'</span><span class=tt-vb__go>Read the answer<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M4.5 3l3 3-3 3"/></svg></span></div></li>';}).join('')+'</ol>');}var cnt=0,me=0;
  var cards=D.models.map(function(m,i){var r=p.res[m.k],A=D.answer(p,m.k),mine=A.list.filter(function(x){return x.n===D.brand;})[0],f=A.list[0];if(mine)me++;if(r.v!=='n')cnt++;
    var t=mine?D.brand+', '+mine.d+'.':f.n+', '+f.d+'.';
    return '<li class=tt-mx-q style="--i:'+i+'" data-v='+r.v+' data-k="'+m.k+'" tabindex=0 role=button aria-label="Read '+esc(m.n)+'’s answer"><div class=tt-mx-q__h>'+V().mlogo(m.k)+'<b>'+esc(m.n)+'</b><span class=tt-pd-v data-v='+r.v+'>'+V().vlab(r)+'</span></div>'+
      '<blockquote>'+hl(D,t)+'</blockquote><div class=tt-mx-q__f><span>'+(mine?'About you':'Names <b>'+esc(f.n)+'</b> first')+'</span><span><b>'+r.src+'</b> pages read</span></div></li>';}).join('');
  var qs=D.quotes.filter(function(q){return q.p===p;});
  return kpis([['Cite you',cnt+'<small>/'+D.models.length+'</small>','assistants today',C1],['Name you',me+'<small>/'+D.models.length+'</small>','in their own words','var(--pd-c2)'],['Quotes saved',String(qs.length),'from recent runs','var(--pd-c3)']])+
    card('tt-pd-wide',head(I.quote,'What AI says, word for word',D.models.length+' assistants · today')+'<ol class=tt-mx-qg>'+cards+'</ol>')+
    (qs.length?card('tt-pd-wide',head(I.quote,'Seen recently',qs.length+' quotes')+'<ol class=tt-mx-tl>'+qs.map(function(q,i){return '<li style="--i:'+i+'"><span class=tt-mx-tl__d>'+V().mlogo(q.m)+'</span><div><div class=tt-mx-tl__h><b>'+esc(mName(D,q.m))+'</b><span class=tt-mx-tone data-t='+q.tone+'>'+({pos:'Positive',neu:'Neutral',res:'Reserved'})[q.tone]+'</span><em>'+esc(q.ago)+' ago</em></div><blockquote>'+hl(D,q.t)+'</blockquote></div></li>';}).join('')+'</ol>'):'');}

// ---------- Sentiment: how warm each assistant is about you ----------
function sentiment(D,p){if(D.real){var L=D.models.map(function(m){var obs=(p.observations||[]).filter(function(r){return r.model===p.res[m.k].model&&r.status==='ok'&&r.mentions_brand===true&&r.sentiment_evidence&&typeof r.sentiment==='number';});if(!obs.length)return null;function pct(fn){return Math.round(obs.filter(function(r){return fn(r.sentiment);}).length/obs.length*100);}var reserved=obs.find(function(r){return r.sentiment<60;});return {m:m.k,pos:pct(function(n){return n>=60;}),neu:pct(function(n){return n>=40&&n<60;}),res:pct(function(n){return n<40;}),words:[],warn:reserved?reserved.sentiment_evidence:'',chg:null};}).filter(Boolean);if(!L.length)return card('tt-pd-wide',head(I.smile,'Each assistant, in detail','No verified data yet'));D=Object.assign({},D,{sentiment:L});}var L=D.sentiment,n=L.length,av=function(k){return Math.round(L.reduce(function(a,s){return a+s[k];},0)/n);},pos=av('pos'),neu=av('neu'),res=Math.max(0,100-pos-neu),chg=D.real?null:Math.round(L.reduce(function(a,s){return a+s.chg;},0)/n);
  var best=L.slice().sort(function(a,b){return b.pos-a.pos;})[0],low=L.slice().sort(function(a,b){return a.pos-b.pos;})[0];
  var words={};L.forEach(function(s){s.words.forEach(function(w,i){words[w]=(words[w]||0)+(s.words.length-i);});});
  var W=Object.keys(words).sort(function(a,b){return words[b]-words[a];}).slice(0,14),wm=words[W[0]]||1;
  var mx=Math.max.apply(0,L.map(function(s){return s.pos;}));
  var hist='<div class=tt-mx-hs>'+L.map(function(s,i){return '<div class=tt-mx-hs__c style="--i:'+i+'" title="'+esc(mName(D,s.m))+': '+s.pos+'% positive"><span class=tt-mx-hs__v>'+s.pos+'%</span><i style="height:'+(s.pos/mx*100).toFixed(1)+'%"></i>'+V().mlogo(s.m)+'</div>';}).join('')+'</div>';
  return kpis([['Positive',pos+'%',sign(chg)+' pts · 30 days',C1],['Neutral',neu+'%','of answers',CN],['Reserved',res+'%','of answers',CR],['Warmest',esc(mName(D,best.m)),best.pos+'% positive','var(--pd-c2)']])+
    '<div class=tt-mx-2>'+card('',head(I.smile,'Tone of every answer','Last 30 days')+donut([['Positive',pos,C1],['Neutral',neu,CN],['Reserved',res,CR]],pos+'%','positive'))+
      card('',head(I.smile,'Positive, by assistant',n+' assistants')+hist)+'</div>'+
    card('tt-pd-wide',head(I.smile,'Each assistant, in detail','<span class=tt-pd-lgd><i data-t=pos></i>Positive<i data-t=neu></i>Neutral<i data-t=res></i>Reserved</span>')+
      '<ol class=tt-mx-sl>'+L.map(function(s,i){return '<li style="--i:'+i+'"><div class=tt-mx-sl__h><span class=tt-pd-ent>'+V().mlogo(s.m)+'<b>'+esc(mName(D,s.m))+'</b></span>'+
        '<span class=tt-mx-sl__bar title="'+s.pos+'% positive · '+s.neu+'% neutral · '+s.res+'% reserved"><i data-t=pos style="flex:'+s.pos+'"></i><i data-t=neu style="flex:'+s.neu+'"></i><i data-t=res style="flex:'+s.res+'"></i></span>'+
        '<span class=tt-mx-sl__n><b>'+s.pos+'%</b><em class=tt-pd-dl data-up='+(s.chg>=0)+'>'+sign(s.chg)+' pts</em></span></div>'+
        '<div class=tt-mx-sl__b><span class=tt-mx-sl__w>'+s.words.map(function(w){return '<span class=tt-pd-pill>'+esc(w)+'</span>';}).join('')+'</span><span class=tt-mx-note>'+I.bulb+esc(s.warn)+'</span></div></li>';}).join('')+'</ol>')+
    '<div class=tt-mx-2>'+card('',head(I.quote,'Words AI uses about you',W.length+' words')+'<div class=tt-mx-wc>'+W.map(function(w,i){var k=words[w]/wm;return '<span style="--i:'+i+';--k:'+k.toFixed(2)+'">'+esc(w)+'</span>';}).join('')+'</div>')+
      card('',head(I.bulb,'Where to win warmth back',esc(mName(D,low.m)))+fills(L.slice().sort(function(a,b){return b.res-a.res;}).slice(0,4).map(function(s){return [V().mlogo(s.m),esc(s.warn),Math.max(6,s.res*2),s.res+'% reserved','color-mix(in oklch,'+CR+' 16%,transparent)'];})))+'</div>';}

// ---------- Strengths: what assistants agree you do well, and where they hesitate ----------
function traits(D){if(D.real)return card('tt-pd-wide',head(I.scale,'How AI weighs you','No verified data yet'));var S=D.traits.filter(function(x){return x.k==='s';}),Wk=D.traits.filter(function(x){return x.k==='w';});
  var avg=function(a){return a.length?Math.round(a.reduce(function(s,x){return s+x.f;},0)/a.length):0;},net=avg(S)-avg(Wk);
  var mx=Math.max.apply(0,D.traits.map(function(x){return x.f;}))||1;
  var bal='<div class=tt-mx-bl><div class=tt-mx-bl__h><span>Weaknesses</span><span>Strengths</span></div>'+
    S.concat(Wk).sort(function(a,b){return b.f-a.f;}).map(function(x,i){var s=x.k==='s',w=(x.f/mx*100).toFixed(1)+'%';
      return '<div class=tt-mx-bl__r style="--i:'+i+'"><span class=tt-mx-bl__l>'+(s?'':'<i data-k=w style="width:'+w+'"></i><em>'+x.f+'%</em>')+'</span><b>'+esc(x.t)+'</b><span class=tt-mx-bl__l data-r>'+(s?'<i data-k=s style="width:'+w+'"></i><em>'+x.f+'%</em>':'')+'</span></div>';}).join('')+'</div>';
  function col(L,k,t){return card('',head(I.scale,t,L.length+' found')+'<ol class=tt-mx-tr>'+L.map(function(x,i){return '<li style="--i:'+i+'" data-k='+k+'>'+
      '<div class=tt-mx-f><span class=tt-mx-f__b style="width:'+x.f+'%"></span><span class=tt-mx-f__t>'+esc(x.t)+'</span>'+pile(x.ms.slice(0,4))+'<span class=tt-mx-f__v>'+x.f+'%</span></div>'+
      '<blockquote>'+hl(D,x.q)+'</blockquote><span class=tt-mx-note>'+I.bulb+esc(x.fix)+'</span></li>';}).join('')+'</ol>');}
  return kpis([['Strengths',String(S.length),avg(S)+'% average agreement',C1],['Weaknesses',String(Wk.length),avg(Wk)+'% average agreement',CR],['Balance',sign(net)+' pts',net>=0?'More praise than doubt':'More doubt than praise','var(--pd-c3)']])+
    card('tt-pd-wide',head(I.scale,'How AI weighs you','Share of answers')+bal)+
    '<div class=tt-mx-2>'+col(S,'s','Strengths')+col(Wk,'w','Weaknesses')+'</div>';}

// the countries this prompt is asked from
function markets(D,p){if(!p.mk||!p.mk.length)return card('tt-pd-wide tt-vb-empty',head(I.globe,'Where this prompt is asked','Not measured yet')+
    '<div class=tt-vb-e><span class=tt-vb-e__i>'+I.globe+'</span><b>No market measured for this prompt yet</b><p>Answers are currently read from one location. Once this prompt is tracked by country, each market shows its share of asks, your rank and the leader there.</p></div>');
  var X=V().derive(D,p),me=(window.ttWS&&ttWS.cur&&ttWS.cur()||{}).logo||'/logo.png';
  var rows=p.mk.map(function(f,i){var m=D.markets.filter(function(z){return z.f===f;})[0]||{n:f.toUpperCase(),rate:0,rank:'—',top:'chatgpt',topShare:0};
    return '<tr style="--i:'+i+'"><td><span class=tt-pd-ent><span class=tt-pd-flag><img src="/flags/'+f+'.png" alt=""></span><b>'+esc(m.n)+'</b></span></td><td class=tt-pd-num>'+X.share[i]+'%</td><td class=tt-pd-num>'+m.rate+'%</td><td class=tt-pd-num>#'+m.rank+'</td>'+
      '<td><span class=tt-pd-ent>'+(m.lead?'<span class=tt-pd-lg><img src="/brands/'+m.lead.k+'.png" alt=""></span>'+esc(m.lead.n):'<span class=tt-pd-lg><img src="'+esc(me)+'" alt=""></span>You')+'</span></td>'+
      '<td><span class=tt-pd-ent>'+V().mlogo(m.top)+esc(mName(D,m.top))+' <span class=tt-pd-mu>'+m.topShare+'%</span></span></td></tr>';}).join('');
  return card('tt-pd-wide',head(I.globe,'Where this prompt is asked',p.mk.length+' markets')+'<div class=tt-pd-tw><table class=tt-pd-tbl><thead><tr><th>Market</th><th class=tt-pd-num>Share of asks</th><th class=tt-pd-num>Mentioned in</th><th class=tt-pd-num>Your rank</th><th>Leader there</th><th>Top assistant</th></tr></thead><tbody>'+rows+'</tbody></table></div>');}

fetch('/tt-explore-detail-more.css?v=5',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){if(!t)return;var s=document.createElement('style');s.textContent=t;document.head.appendChild(s);});
window.ttPdMore={verbatim:verbatim,sentiment:sentiment,traits:traits,markets:markets,icons:I};
})();
