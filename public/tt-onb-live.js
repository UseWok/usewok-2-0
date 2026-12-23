(function(){
// Onboarding › last page: the live session. Left, the ten buyer questions written from the site; right, the question
// as it was sent and each assistant's answer (Google AI Mode, ChatGPT, Gemini). It plays one question after another
// down the list, showing whether the brand is named. Answers come from /api/live-scan (Bright Data, started as soon
// as the website was entered); until they arrive the question shows as sent and the answer as a skeleton.
if(window.ttOnbLive)return;
var d=document,FR=(function(){try{return localStorage.getItem('tt-lang')==='fr';}catch(e){return false;}})();
var E=[['aimode','Google AI Mode','/models/google-ai.svg'],['chatgpt','ChatGPT','/models/chatgpt-w.png'],['gemini','Gemini','/models/gemini.png']];
var T=FR?{q:'Questions',sent:'Envoyé',wait:'En attente de la réponse',cited:'Cite votre site',named:'Vous mentionne',miss:'Ne vous mentionne pas',fail:'Pas de réponse',asking:'Interrogation de Google AI Mode, ChatGPT et Gemini',got:function(a,b){return a+' réponses sur '+b+' reçues';},prep:'Rédaction des questions à partir de votre site',done:'Analyse terminée'}
  :{q:'Questions',sent:'Sent',wait:'Waiting for the answer',cited:'Cites your site',named:'Names you',miss:'Does not name you',fail:'No answer',asking:'Asking Google AI Mode, ChatGPT and Gemini',got:function(a,b){return a+' of '+b+' answers in';},prep:'Writing questions from your website',done:'Analysis complete'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function tok(){return Promise.resolve(typeof window.ttToken==='function'?ttToken():null);}
function api(method,body){return tok().then(function(t){if(!t)throw new Error('auth');return fetch('/api/live-scan',{method:method,cache:'no-store',headers:Object.assign({authorization:'Bearer '+t},body?{'content-type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});})
  .then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'error');return v;});});}
// starts the session for a website (safe to call again: the server reuses a session for 30 minutes)
function start(site,brand){if(!site)return Promise.resolve(null);return api('POST',{url:site,brand:brand||''}).catch(function(){return null;});}

// ---------- the view ----------
function mount(frame,o){var S=null,cur=0,eng=0,manual=0,timer=0,typing=0,poll=0,dead=false,tip=null;
  frame.innerHTML='<div class=tt-ol><aside class=tt-ol-l><p class=tt-ol-h>'+T.q+'</p><ol class=tt-ol-q></ol></aside><section class=tt-ol-r aria-live=polite></section></div>';
  var list=frame.querySelector('.tt-ol-q'),pane=frame.querySelector('.tt-ol-r');
  function ans(i,k){if(!S)return null;for(var j=0;j<S.answers.length;j++){var a=S.answers[j];if(a.i===i&&a.engine===k)return a;}return null;}
  function state(i,k){var a=ans(i,k);if(a)return a.failed||!a.text?'f':a.cited?'c':a.mentioned?'m':'n';return S&&S.engines&&S.engines[k]==='failed'?'f':'p';}
  function count(){return S?S.answers.filter(function(a){return a.text;}).length:0;}
  function rows(){var P=S?S.prompts:[];if(!P.length){list.innerHTML=[0,1,2,3,4,5].map(function(){return '<li class=tt-ol-sk><i></i></li>';}).join('');return;}
    list.innerHTML=P.map(function(p,i){return '<li><button type=button data-i='+i+(i===cur?' aria-current=true':'')+'><span class=tt-ol-n>'+(i+1)+'</span><span class=tt-ol-t>'+esc(p)+'</span><span class=tt-ol-s>'+E.map(function(e){return '<i data-s='+state(i,e[0])+'></i>';}).join('')+'</span></button></li>';}).join('');
    var a=list.querySelector('[aria-current]');if(a){var lr=list.getBoundingClientRect(),ar=a.getBoundingClientRect();if(ar.top<lr.top||ar.bottom>lr.bottom)list.scrollTo({top:a.offsetTop-list.clientHeight/2+a.offsetHeight/2,behavior:'smooth'});}}
  function verdict(s){return s==='c'?['ok',T.cited]:s==='m'?['ok',T.named]:s==='n'?['no',T.miss]:s==='f'?['no',T.fail]:null;}
  function mark(text){var b=S&&S.brand,root=S&&S.domain&&S.domain.split('.')[0],h=esc(text);[b,S&&S.domain,root&&root.length>3?root:''].filter(Boolean).forEach(function(w){h=h.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>');});return h.replace(/\n/g,'<br>');}
  function render(type){clearInterval(typing);var P=S?S.prompts:[];
    if(!P.length){pane.innerHTML='<div class=tt-ol-bub data-sk><i></i></div><div class=tt-ol-ans>'+skel()+'</div>';return;}
    var k=E[eng][0],a=ans(cur,k),st=state(cur,k),v=verdict(st);
    pane.innerHTML='<div class=tt-ol-bub><span>'+esc(P[cur])+'</span><small>'+T.sent+'</small></div>'+
      '<div class=tt-ol-eng role=tablist>'+E.map(function(e,j){return '<button type=button role=tab data-e='+j+' aria-selected='+(j===eng)+' data-tip="'+e[1]+'" data-s='+state(cur,e[0])+'><img src="'+e[2]+'" alt="'+e[1]+'"></button>';}).join('')+'</div>'+
      '<div class=tt-ol-ans>'+(a&&a.text?'<p class=tt-ol-tx></p>':st==='f'?'<p class=tt-ol-fail>'+T.fail+'</p>':skel())+'</div>'+
      (v?'<div class=tt-ol-v data-t='+v[0]+'><i></i>'+v[1]+(a&&a.sources&&a.sources.length?'<span class=tt-ol-src>'+a.sources.slice(0,4).map(function(h){return '<img src="/api/logo?domain='+encodeURIComponent(h)+'" alt="" title="'+esc(h)+'">';}).join('')+'</span>':'')+'</div>':'');
    if(a&&a.text){var el=pane.querySelector('.tt-ol-tx'),full=a.text.slice(0,900),n=type?0:full.length;
      var step=function(){n=Math.min(full.length,n+Math.max(6,Math.ceil(full.length/45)));el.innerHTML=mark(full.slice(0,n))+(n<full.length?'<span class=tt-ol-car></span>':'');if(n>=full.length)clearInterval(typing);};
      step();if(type)typing=setInterval(step,28);}}
  function skel(){return '<div class=tt-ol-skl><span>'+T.wait+'</span><i></i><i></i><i></i></div>';}
  // autoplay: each question shows its answered assistants one after another, then the next question, down to the end
  function tick(){clearTimeout(timer);if(dead)return;var P=S?S.prompts:[];
    if(P.length&&Date.now()>manual){var answered=E.map(function(e,j){return ans(cur,e[0])&&ans(cur,e[0]).text?j:-1;}).filter(function(j){return j>=0;}),pos=answered.indexOf(eng);
      if(answered.length&&pos>-1&&pos<answered.length-1)eng=answered[pos+1];
      else{cur=(cur+1)%P.length;var nx=E.map(function(e,j){return ans(cur,e[0])&&ans(cur,e[0]).text?j:-1;}).filter(function(j){return j>=0;});eng=nx.length?nx[0]:0;}
      rows();render(true);}
    timer=setTimeout(tick,count()?4200:1800);}
  frame.addEventListener('click',function(e){var b=e.target.closest('[data-i],[data-e]');if(!b)return;manual=Date.now()+12000;
    if(b.hasAttribute('data-i')){cur=+b.getAttribute('data-i');var nx=E.map(function(x,j){return ans(cur,x[0])&&ans(cur,x[0]).text?j:-1;}).filter(function(j){return j>=0;});eng=nx.length?nx[0]:0;rows();}
    else eng=+b.getAttribute('data-e');render(true);tick();});
  // the dark name window over each assistant logo
  frame.addEventListener('pointerover',function(e){var b=e.target.closest('[data-tip]');if(!b){if(tip)tip.removeAttribute('data-on');return;}
    if(!tip){tip=d.createElement('div');tip.className='tt-ol-tip';d.body.appendChild(tip);}tip.textContent=b.getAttribute('data-tip');var r=b.getBoundingClientRect();
    tip.style.left=(r.left+r.width/2)+'px';tip.style.top=(r.top-8)+'px';tip.setAttribute('data-on','');});
  frame.addEventListener('pointerleave',function(){if(tip)tip.removeAttribute('data-on');});
  function progress(){if(!o.onProgress)return;var n=count(),tot=S?S.prompts.length*E.length:0;
    o.onProgress(!S?T.prep:S.status!=='running'?T.done:n?T.asking+' · '+T.got(n,tot):T.asking);}
  function done(){return !!S&&(S.status!=='running'||E.filter(function(e){return S.engines[e[0]]==='done';}).length>=2);}
  function load(){if(dead)return;api('GET').then(function(v){var s=v.scan;
      if(!s||(o.site&&s.domain&&String(o.site).toLowerCase().indexOf(s.domain.split('.')[0])<0)){return start(o.site,o.brand).then(function(r){if(r&&r.scan)apply(r.scan);else if(o.onReady)o.onReady(false);});}
      apply(s);}).catch(function(){}).then(function(){if(!dead&&!(S&&S.status!=='running'))poll=setTimeout(load,4000);});}
  function apply(s){var first=!S||S.prompts.length!==s.prompts.length,before=count();S=s;if(first){cur=0;eng=0;}rows();if(first||count()!==before&&Date.now()>manual)render(first);progress();if(done()&&o.onReady)o.onReady(true);}
  rows();render();progress();load();tick();
  return {stop:function(){dead=true;clearTimeout(timer);clearTimeout(poll);clearInterval(typing);if(tip)tip.remove();}};}
var css='.tt-ol{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,40%) minmax(0,1fr);background:var(--card);color:var(--foreground);font-size:12.5px;text-align:left}'+
'.tt-ol-l{display:flex;min-height:0;flex-direction:column;border-right:1px solid var(--border)}.tt-ol-h{margin:0;padding:12px 14px 6px;font-size:11px;font-weight:500;color:var(--muted-foreground)}'+
'.tt-ol-q{flex:1;min-height:0;margin:0;padding:0 6px 8px;list-style:none;overflow-y:auto;scrollbar-width:none}.tt-ol-q::-webkit-scrollbar{display:none}'+
'.tt-ol-q button{display:flex;width:100%;align-items:flex-start;gap:8px;padding:7px 8px;border:0;border-radius:8px;background:none;font:inherit;color:var(--muted-foreground);text-align:left;cursor:pointer;transition:background-color .2s,color .2s}'+
'.tt-ol-q button:hover{color:var(--foreground)}.tt-ol-q button[aria-current]{background:color-mix(in oklch,var(--foreground) 8%,transparent);color:var(--foreground)}'+
'.tt-ol-n{flex:none;width:14px;font-size:11px;line-height:17px;opacity:.6;font-variant-numeric:tabular-nums}.tt-ol-t{flex:1;min-width:0;line-height:17px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
'.tt-ol-s{display:flex;flex:none;gap:3px;padding-top:6px}.tt-ol-s i{width:5px;height:5px;border-radius:50%;background:color-mix(in oklch,var(--foreground) 22%,transparent)}'+
'.tt-ol-s i[data-s=c],.tt-ol-s i[data-s=m]{background:#4ade80}.tt-ol-s i[data-s=n]{background:#f87171}.tt-ol-s i[data-s=p]{animation:olP 1.2s ease-in-out infinite}@keyframes olP{50%{opacity:.25}}'+
'.tt-ol-sk{padding:9px 8px}.tt-ol-sk i,.tt-ol-bub[data-sk] i,.tt-ol-skl i{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,var(--muted) 25%,color-mix(in oklch,var(--muted),var(--foreground) 8%) 50%,var(--muted) 75%);background-size:200% 100%;animation:olSk 1.3s linear infinite}@keyframes olSk{from{background-position:150% 0}to{background-position:-50% 0}}'+
'.tt-ol-r{display:flex;min-width:0;min-height:0;flex-direction:column;gap:10px;padding:14px;overflow:hidden}'+
'.tt-ol-bub{align-self:flex-end;display:flex;max-width:88%;flex-direction:column;align-items:flex-end;gap:3px;animation:olIn .35s cubic-bezier(.22,1,.36,1) both}.tt-ol-bub span{padding:8px 12px;border-radius:14px 14px 4px 14px;background:color-mix(in oklch,var(--foreground) 10%,transparent);line-height:1.4}'+
'.tt-ol-bub small{font-size:10.5px;color:var(--muted-foreground)}.tt-ol-bub[data-sk]{width:60%}.tt-ol-bub[data-sk] i{width:100%;height:30px;border-radius:14px}@keyframes olIn{from{opacity:0;transform:translateY(6px)}}'+
'.tt-ol-eng{display:flex;gap:4px}.tt-ol-eng button{position:relative;display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:none;cursor:pointer;opacity:.45;transition:opacity .2s,background-color .2s}'+
'.tt-ol-eng button:hover{opacity:.8}.tt-ol-eng button[aria-selected=true]{opacity:1;background:color-mix(in oklch,var(--foreground) 9%,transparent)}.tt-ol-eng img{width:16px;height:16px;object-fit:contain}'+
'.tt-ol-eng button::after{content:"";position:absolute;right:3px;bottom:3px;width:5px;height:5px;border-radius:50%;box-shadow:0 0 0 1.5px var(--card)}.tt-ol-eng [data-s=c]::after,.tt-ol-eng [data-s=m]::after{background:#4ade80}.tt-ol-eng [data-s=n]::after{background:#f87171}'+
'.tt-ol-ans{flex:1;min-height:0;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,#000 75%,transparent);mask-image:linear-gradient(180deg,#000 75%,transparent)}.tt-ol-tx{margin:0;line-height:1.55;color:color-mix(in oklch,var(--foreground) 86%,transparent)}'+
'.tt-ol-tx mark{padding:0 2px;border-radius:3px;background:color-mix(in oklch,#a594ff 35%,transparent);color:var(--foreground)}.tt-ol-car{display:inline-block;width:6px;height:12px;margin-left:2px;vertical-align:-1px;background:var(--foreground);animation:olP .8s steps(1) infinite}'+
'.tt-ol-skl{display:grid;gap:8px}.tt-ol-skl span{font-size:11.5px;background:linear-gradient(90deg,var(--muted-foreground) 35%,var(--foreground) 50%,var(--muted-foreground) 65%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:olSw 2.2s linear infinite}@keyframes olSw{from{background-position:100% 0}to{background-position:-150% 0}}'+
'.tt-ol-skl i:nth-of-type(2){width:86%}.tt-ol-skl i:nth-of-type(3){width:64%}.tt-ol-fail{margin:0;color:var(--muted-foreground)}'+
'.tt-ol-v{display:flex;flex:none;align-items:center;gap:6px;font-size:11.5px;font-weight:500;animation:olIn .3s ease both}.tt-ol-v i{width:6px;height:6px;border-radius:50%}.tt-ol-v[data-t=ok]{color:#4ade80}.tt-ol-v[data-t=ok] i{background:#4ade80}.tt-ol-v[data-t=no]{color:var(--muted-foreground)}.tt-ol-v[data-t=no] i{background:#f87171}'+
'.tt-ol-src{display:flex;gap:4px;margin-left:auto}.tt-ol-src img{width:14px;height:14px;border-radius:3px;object-fit:contain}'+
'.tt-ol-tip{position:fixed;z-index:2147483300;padding:4px 8px;border-radius:6px;background:#1f1f22;box-shadow:inset 0 0 0 1px #ffffff1f,0 8px 20px -8px #00000080;font:500 11.5px/1.3 Inter,system-ui,sans-serif;color:#fafafa;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,-100%) translateY(3px);transition:opacity .12s,transform .12s}.tt-ol-tip[data-on]{opacity:1;transform:translate(-50%,-100%)}'+
'@media (max-width:560px){.tt-ol{grid-template-columns:1fr}.tt-ol-l{display:none}}@media (prefers-reduced-motion:reduce){.tt-ol *{animation:none!important}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
window.ttOnbLive={mount:mount,start:start};
})();
