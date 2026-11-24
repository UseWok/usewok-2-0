(function(){
// Defense · two qualitative sections: what the assistants say about you (and what the agents changed),
// and the threats coming next, with the agent already on each one. Words and states, no thin progress bars.
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={say:S('<path d="M3 4.5h12v7.5H8l-3.5 3v-3H3z"/><path d="M6 7.5h6M6 9.8h3.5"/>'),radar:S('<circle cx="9" cy="9" r="6.5"/><circle cx="9" cy="9" r="3"/><path d="M9 9l4.6-4.6"/>'),
  arrow:'<svg viewBox="0 0 16 16" width=12 height=12 fill=none stroke=currentColor stroke-width=1.7 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3 8h10M9 4l4 4-4 4"/></svg>'};
function ml(k){return '<span class=tt-df-ml><img src="/models/'+k+'.png" data-m="'+k+'" alt=""></span>';}
function ag(D,k){return D.agents.filter(function(a){return a.k===k;})[0];}
var VL={held:'Defended',fixed:'Corrected',open:'Contested',watch:'Under watch'};
// a card that opens and closes from its header, closed by default
var CHV='<span class=tt-df-tg__c aria-hidden=true><svg viewBox="0 0 12 12" width=14 height=14 fill=currentColor><path d="M6 9.25a.75.75 0 0 1-.53-.22L1.22 4.78a.75.75 0 0 1 1.06-1.06L6 7.44l3.72-3.72a.75.75 0 1 1 1.06 1.06L6.53 9.03a.75.75 0 0 1-.53.22z"/></svg></span>';
function fold(cls,ic,t,hint,body){return '<section class="tt-df-card '+cls+'"><div class="tt-df-ch tt-df-tg" role=button tabindex=0 aria-expanded=false data-df-tg><span class=tt-df-ttl>'+ic+'<span role=heading aria-level=2>'+esc(t)+'</span></span>'+
  '<span class=tt-df-tg__r>'+hint+CHV+'</span></div><div class=tt-df-cl><div>'+body+'</div></div></section>';}
function toggle(h){var s=h.parentNode,on=!s.hasAttribute('data-open');s.toggleAttribute('data-open',on);h.setAttribute('aria-expanded',on?'true':'false');}
document.addEventListener('click',function(e){var h=e.target.closest&&e.target.closest('[data-df-tg]');if(h)toggle(h);});
document.addEventListener('keydown',function(e){var h=e.target.closest&&e.target.closest('[data-df-tg]');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggle(h);}});

// ---------- what the assistants say about you ----------
function said(D){var P=ttDfParts,b=D.brand,M=D.models,R=D.rivals;
  var rows=[{m:M[0],v:'held',a:'strategy',now:b+' is a solid pick for a small brand that wants to show up in AI answers.',note:'Held for 6 weeks, re-checked every day'},
    {m:M[1],v:'fixed',a:'writer',was:b+' mostly tracks keywords, like '+R[0].n+'.',now:b+' writes and publishes the answers that assistants quote.',note:'Changed after 2 articles and a comparison page'},
    {m:M[2],v:'open',a:'writer',now:R[2].n+' is often recommended before '+b+' for agencies.',note:'A riposte is being written for this claim'},
    {m:M[3],v:'watch',a:'marketer',now:b+' is newer and has fewer reviews than '+R[1].n+'.',note:'Fresh reviews and echoes are on their way'}];
  return fold('tt-df-sd',IC.say,'What assistants say about you','<span class=tt-df-hint>Their exact words, and what your agents changed</span>',
    '<ol class=tt-df-sdl>'+rows.map(function(x,i){var a=ag(D,x.a);
      return '<li style="--i:'+i+'" data-v='+x.v+'><div class=tt-df-sd__h>'+ml(x.m.k)+'<b>'+x.m.n+'</b><span class=tt-df-vd data-v='+x.v+'><i></i>'+VL[x.v]+'</span></div>'+
        (x.was?'<p class=tt-df-sd__was data-tt-notr>“'+esc(x.was)+'”</p><span class=tt-df-sd__ar>'+IC.arrow+'</span>':'')+
        '<p class=tt-df-sd__q data-tt-notr>“'+esc(x.now)+'”</p><div class=tt-df-sd__f>'+P.av(a,'s')+'<span><b>'+a.n+'</b> · '+esc(x.note)+'</span></div></li>';}).join('')+'</ol>');}

// ---------- what is coming next ----------
var LV={high:'Likely soon',mid:'Possible',low:'Unlikely'};
function threats(D){var P=ttDfParts,R=D.rivals,M=D.models;
  var rows=[{l:'high',rv:R[0],t:R[0].n+' is preparing a new “best AEO tools” comparison',why:'Their sitemap gained 3 comparison pages this week',a:'writer',ready:'An answer-first rebuttal is drafted and ready to publish'},
    {l:'mid',m:M[1],t:M[1].n+' should refresh its sources this month',why:'Last refresh moved 4 of your prompts',a:'research',ready:'Will re-read every answer within minutes of the update'},
    {l:'mid',rv:R[3],t:R[3].n+' is running a review campaign on G2',why:'Review volume doubled in 10 days',a:'marketer',ready:'Three echoes and a customer story are queued'},
    {l:'low',rv:R[4],t:R[4].n+' may target “'+D.pos[0].p.t+'”',why:'They started ranking on close questions',a:'strategy',ready:'Your page for this prompt was strengthened in advance'}];
  return fold('tt-df-th',IC.radar,'Threats ahead','<span class=tt-df-hint>Seen before they cost you, already answered</span>',
    '<ol class=tt-df-thl>'+rows.map(function(x,i){var a=ag(D,x.a);
      return '<li style="--i:'+i+'"><span class=tt-df-th__s>'+(x.m?ml(x.m.k):'<span class=tt-df-rv>'+window.ttDfRvTile(x.rv)+'</span>')+'</span>'+
        '<div class=tt-df-th__b><div><b data-tt-notr>'+esc(x.t)+'</b><span class=tt-df-lv data-l='+x.l+'><i></i>'+LV[x.l]+'</span></div><em>'+esc(x.why)+'</em>'+
        '<p>'+P.av(a,'s')+'<span><b>'+a.n+'</b> · '+esc(x.ready)+'</span></p></div></li>';}).join('')+'</ol>');}
// ---------- omnipresence: four numbers and the defense heatmap, built like the home usage panel ----------
function fd(dt){return dt.toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function omni(D){var P=ttDfParts,N=D.N,today=D.dates[N-1],per={},act=0,rips=0;
  D.rip.forEach(function(r){per[r.d]=(per[r.d]||0)+1;if(r.kind!=='Signal')rips++;});
  var mon=new Date(today.getFullYear(),today.getMonth(),today.getDate()-((today.getDay()+6)%7)-23*7),cols='';
  for(var w=0;w<24;w++){var c='';for(var k=0;k<7;k++){var dt=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+w*7+k),i=Math.round((dt-D.dates[0])/864e5),n=per[i]||0,l=0,t;
      if(dt>today){c+='<span class=tt-df-hm__c data-f></span>';continue;}
      if(i>=0&&i<N){l=n?Math.min(4,n+1):(i*7)%5===0?1:0;if(l)act++;t=n?n+' AI action'+(n>1?'s':''):l?'Watching, nothing to answer':'Quiet day';}else t='Before your pack';
      c+='<span class=tt-df-hm__c data-l='+l+' data-d="'+fd(dt)+'" data-t="'+t+'"'+(i>=0&&i<N?' data-s="'+Math.round(D.withP[i])+'"':'')+'></span>';}
    cols+='<div class=tt-df-hm__w>'+c+'</div>';}
  var tiles=[['Omnipresence index',D.omni],['Active defense days',act]];
  return '<section class="tt-df-card tt-df-om">'+P.head(P.icons.gauge,'Omnipresence','<span class=tt-df-chip data-up=true>+'+D.omniChg+' this pack</span>')+
    '<div class=tt-df-om__in><div class=tt-df-om__g>'+tiles.map(function(x){return '<div class=tt-df-om__t><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>';}).join('')+'</div>'+
    '<div class=tt-df-hm aria-label="Defense activity heatmap"><div class=tt-df-hm__r>'+cols+'</div><div class=tt-df-hm__tip role=tooltip></div></div></div></section>';}
// the exact score of a day, in a small floating window over the cell
document.addEventListener('pointerover',function(e){var c=e.target.closest&&e.target.closest('.tt-df-hm__c[data-d]'),hm=c&&c.closest('.tt-df-hm');
  [].forEach.call(document.querySelectorAll('.tt-df-hm[data-hov]'),function(x){if(x!==hm)x.removeAttribute('data-hov');});if(!c)return;
  var tip=hm.querySelector('.tt-df-hm__tip'),s=c.getAttribute('data-s');
  tip.innerHTML='<b>'+c.getAttribute('data-d')+'</b>'+(s?'<span>Omnipresence<em>'+s+'</em></span>':'')+'<small>'+c.getAttribute('data-t')+'</small>';
  var r=c.getBoundingClientRect(),h=hm.getBoundingClientRect(),tw=tip.offsetWidth;hm.setAttribute('data-hov','');
  tip.style.left=Math.max(0,Math.min(h.width-tw,r.left-h.left+r.width/2-tw/2))+'px';tip.style.top=(r.top-h.top-tip.offsetHeight-8)+'px';});
window.ttDfMore={said:said,threats:threats,omni:omni};
})();
