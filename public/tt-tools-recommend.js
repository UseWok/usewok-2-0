(function(){
// Featured free tool "Does AI recommend you?": five real buyer questions, written from the site's own words,
// asked to ChatGPT with live web search. Results are saved on the account, per workspace.
// It replaces the Reading Time analyzer, and every card description is shortened so it reads in full.
var T=window.ttTW;if(!T)return;
var d=document,q=T.q,esc=T.esc;
var SHORT={
  vision:'Read your page the way GPTBot and ClaudeBot do: raw text, no JavaScript. See what AI misses.',
  robots:'Check in seconds which of 12 AI crawlers can reach your site, and get a fixed robots.txt.',
  llms:'Generate a clean llms.txt that tells AI assistants who you are, or validate your live file.',
  answer:'Trim a paragraph to the 40 to 50 words AI answers quote, with ready-to-paste HTML.',
  fluff:'Find the clichés that make content sound generated, and see what real information to add.',
  table:'Turn raw notes into a clean comparison table that AI answers and readers can quote.',
  quote:'Get 8 sentence patterns that AI engines and journalists reuse as a trusted source.',
  vs:'Outline a fair “X vs Y” or alternatives page: headings, criteria grid and verdict.',
  npov:'Replace promotional words with neutral, factual phrasing that AI trusts more.',
  read:'Score clarity as you type and see which sentences to split for B2B readers.',
  mdfmt:'Paste Markdown once and get clean versions for Medium, Substack and Dev.to.',
  hooks:'Discussion titles for Reddit and Hacker News that start debate, not ad flags.',
  thread:'Turn one article into an X thread, a LinkedIn post and a carousel outline.',
  utm:'Build tracked links for every channel and test that each one still answers.',
  jsonld:'Article JSON-LD with about, mentions and citation, so AI links content to your brand.',
  faq:'Build an FAQ live and copy error-free FAQPage schema that search and AI read.',
  links:'List every link on a page with its real status: dofollow, nofollow, sponsored.',
  og:'Preview your link card on X, LinkedIn, Slack, Telegram and iMessage before sharing.'
};
var ICON=T.S('<path d="M2.75 4.75a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8.5l-3.25 2.5V12.75h-.5a2 2 0 0 1-2-2z"/><path d="M6.5 7.9l1.6 1.6 3.4-3.5"/>');
var TOOL={id:'recommend',cat:'answers',k:'AI answers',icon:ICON,t:'Does AI recommend you?',badge:'Featured',hot:1,featured:1,m:'Live ChatGPT answers',
  d:'We ask ChatGPT 5 real buyer questions about your market and show if it recommends you, or who it names instead.',
  sub:'Five questions written the way your buyers actually ask them, using your site’s own words, answered live by ChatGPT with web search. See where you stand and who gets recommended instead.'};
var list=T.tools;
for(var i=list.length-1;i>=0;i--){if(list[i].id==='rtime')list.splice(i,1);else if(SHORT[list[i].id])list[i].d=SHORT[list[i].id];}
list.unshift(TOOL);

var st=d.createElement('style');st.textContent=
'[data-testid="free tool recommend"]{box-shadow:0 0 0 1px color-mix(in oklab,var(--tw-brand,#7d68f2) 45%,transparent),0 10px 30px -14px color-mix(in oklab,var(--tw-brand,#7d68f2) 55%,transparent)!important;background-image:radial-gradient(120% 90% at 100% 0%,color-mix(in oklab,var(--tw-brand,#7d68f2) 12%,transparent),transparent 60%)}'+
'@media (min-width:768px){[data-testid="free tool recommend"]{grid-column:span 2}}'+
'.rc-steps{display:flex;flex-direction:column;gap:8px;margin-top:14px}.rc-step{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted-foreground)}'+
'.rc-step i{width:16px;height:16px;border-radius:50%;flex:none;border:1.5px solid currentColor;opacity:.5}.rc-step[data-on]{color:var(--foreground)}.rc-step[data-on] i{opacity:1;border-color:var(--tw-brand,#7d68f2);border-top-color:transparent;animation:rcSpin .8s linear infinite}'+
'.rc-step[data-done] i{opacity:1;border:0;background:var(--tw-brand,#7d68f2)}@keyframes rcSpin{to{transform:rotate(1turn)}}'+
'.rc-sum{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.rc-score{font-size:40px;font-weight:600;letter-spacing:-.03em;line-height:1}.rc-score small{font-size:15px;font-weight:500;color:var(--muted-foreground);margin-left:4px}'+
'.rc-sum p{margin:0;font-size:14px;color:var(--muted-foreground);max-width:46ch}.rc-sum b{color:var(--foreground);font-weight:600}'+
'.rc-site{margin-top:12px;font-size:12px;color:var(--muted-foreground)}'+
'.rc-q{margin-top:12px;border-radius:14px;box-shadow:0 0 0 1px color-mix(in oklab,var(--border) 80%,transparent);background:var(--card);overflow:hidden}'+
'.rc-q>button{all:unset;box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;width:100%;padding:14px 16px;cursor:pointer}'+
'.rc-tag{flex:none;font-size:11.5px;font-weight:600;padding:3px 8px;border-radius:999px;margin-top:1px}.rc-tag[data-y]{color:#3fb950;background:color-mix(in oklab,#3fb950 14%,transparent)}.rc-tag[data-n]{color:#f0883e;background:color-mix(in oklab,#f0883e 14%,transparent)}'+
'.rc-qt{flex:1;min-width:0;font-size:14px;font-weight:500;line-height:1.45}.rc-qt span{display:block;margin-top:4px;font-size:12.5px;font-weight:400;color:var(--muted-foreground)}'+
'.rc-ans{display:none;padding:0 16px 16px;font-size:13.5px;line-height:1.6;color:var(--foreground);overflow-wrap:anywhere}.rc-q[data-open] .rc-ans{display:block}'+
'.rc-ans p{margin:0 0 8px}.rc-ans ul{margin:0 0 8px;padding-left:18px}.rc-ans a{color:var(--tw-brand,#7d68f2);text-decoration:underline;text-underline-offset:2px}.rc-ans h4{margin:10px 0 4px;font-size:13.5px}'+
'.rc-src{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.rc-src span{font-size:11.5px;padding:2px 8px;border-radius:999px;background:color-mix(in oklab,currentColor 7%,transparent);color:var(--muted-foreground)}'+
'.rc-hist{margin-top:16px;display:flex;flex-wrap:wrap;gap:8px}.rc-hist button{all:unset;cursor:pointer;font-size:12.5px;padding:6px 10px;border-radius:999px;box-shadow:0 0 0 1px var(--border);color:var(--muted-foreground)}.rc-hist button:hover{color:var(--foreground)}'+
'@media (prefers-reduced-motion:reduce){.rc-step i{animation:none!important}}';
d.head.appendChild(st);

function tok(){try{if(window.ttToken)return ttToken()||'';return localStorage.getItem('base44_access_token')||'';}catch(e){return '';}}
function ws(){try{var w=JSON.parse(localStorage.getItem('tt-ws')||'null');return String((w&&w.cur)||'');}catch(e){return '';}}
function api(method,body){var t=tok();if(!t)return Promise.reject(new Error('Sign in to run this check.'));
  var url='/api/brand-check'+(method==='GET'?'?workspace='+encodeURIComponent(ws()):'');
  return fetch(url,{method:method,headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:body?JSON.stringify(body):undefined})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error(T.ERR[j.error]||(j.error==='empty_site'?'This page has no title, heading or description to work from.':j.error)||'Something went wrong. Please try again.');return j;});});}
function md(s){return String(s||'').split(/\n{2,}/).map(function(b){b=b.trim();if(!b)return '';
  function il(x){return esc(x).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target=_blank rel="noopener nofollow">$1</a>');}
  var h=b.match(/^#{1,6} (.*)/);if(h)return '<h4>'+il(h[1])+'</h4>';
  if(/^(\s*[-*] |\s*\d+\. )/.test(b))return '<ul>'+b.split('\n').map(function(x){return '<li>'+il(x.replace(/^\s*([-*] |\d+\. )/,''))+'</li>';}).join('')+'</ul>';
  return '<p>'+il(b).replace(/\n/g,'<br>')+'</p>';}).join('');}
function report(c){var ok=c.results.filter(function(r){return !r.failed;}),yes=ok.filter(function(r){return r.mentioned;});
  var rivals={};ok.forEach(function(r){(r.brands||[]).forEach(function(b){rivals[b]=(rivals[b]||0)+1;});});
  var top=Object.keys(rivals).sort(function(a,b){return rivals[b]-rivals[a];}).slice(0,3);
  var line=yes.length?'ChatGPT recommends <b>'+esc(c.brand)+'</b> in <b>'+yes.length+' of '+ok.length+'</b> answers.':'ChatGPT does not recommend <b>'+esc(c.brand)+'</b> in any of the '+ok.length+' answers yet.';
  if(top.length)line+=' Most named instead: <b>'+top.map(esc).join(', ')+'</b>.';
  return '<div class=tw-box><div class=rc-sum><div class=rc-score>'+c.score+'<small>%</small></div><p>'+line+'</p></div>'+
    '<div class=rc-site>'+esc(c.url)+(c.site&&c.site.h1?' · “'+esc(c.site.h1)+'”':'')+'</div></div>'+
    c.results.map(function(r,i){var tag=r.failed?'<span class=rc-tag data-n>No answer</span>':r.mentioned?'<span class=rc-tag data-y>'+(r.position?'#'+r.position:'Mentioned')+'</span>':'<span class=rc-tag data-n>Not named</span>';
      var sub=r.mentioned?(r.note||'Your brand is part of the answer.'):(r.brands&&r.brands.length?'Recommends '+r.brands.slice(0,4).join(', '):'');
      return '<div class=rc-q'+(i===0?' data-open':'')+'><button type=button aria-expanded="'+(i===0)+'">'+tag+'<span class=rc-qt>'+esc(r.q)+(sub?'<span>'+esc(sub)+'</span>':'')+'</span></button>'+
        '<div class=rc-ans>'+md(r.answer)+(r.sources&&r.sources.length?'<div class=rc-src>'+r.sources.map(function(s){return '<span>'+esc(s)+'</span>';}).join('')+'</div>':'')+'</div></div>';}).join('');}

function mount(el){
  el.innerHTML='<div class=tw-box><form class=tw-row novalidate><input class=tw-in name=u type=url inputmode=url autocomplete=off spellcheck=false placeholder="https://yourbrand.com" aria-label="Your website"><button class=tw-btn type=submit>'+ICON+'Ask ChatGPT</button></form>'+
    '<p class=tw-hint>We read your title, H1 and description, write 5 buyer questions in your words, then ask ChatGPT with live web search. Takes about a minute.</p><div class=tw-msg></div><div class=rc-steps hidden></div></div><div class=tw-res></div><div class=rc-hist hidden></div>';
  var f=q('form',el),msg=q('.tw-msg',el),res=q('.tw-res',el),steps=q('.rc-steps',el),hist=q('.rc-hist',el),past=[],timer=0;
  var STEPS=['Reading your site','Writing 5 buyer questions in your words','Asking ChatGPT with live web search','Checking every answer for your brand'];
  function progress(on){clearInterval(timer);if(!on){steps.hidden=true;return;}steps.hidden=false;var k=0;
    function draw(){steps.innerHTML=STEPS.map(function(s,i){return '<div class=rc-step'+(i<k?' data-done':i===k?' data-on':'')+'><i></i>'+esc(s)+'</div>';}).join('');}
    draw();var at=[3000,9000,42000];timer=setInterval(function(){if(k<STEPS.length-1&&Date.now()-start>at[k]){k++;draw();}},500);var start=Date.now();}
  function drawHist(){if(past.length<2){hist.hidden=true;return;}hist.hidden=false;
    hist.innerHTML=past.map(function(c,i){return '<button type=button data-i='+i+'>'+esc(c.brand)+' · '+c.score+'% · '+new Date(c.created).toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</button>';}).join('');}
  api('GET').then(function(j){past=j.checks||[];if(past[0]&&!res.innerHTML){res.innerHTML=report(past[0]);f.u.value=past[0].url;}drawHist();}).catch(function(){});
  f.addEventListener('submit',function(e){e.preventDefault();var u=T.normUrl(f.u.value),b=q('button',f);msg.innerHTML='';
    if(!u){msg.innerHTML='<div class=tw-err>'+T.ERR.invalid_url+'</div>';return;}f.u.value=u;res.innerHTML='';b.disabled=true;b.style.opacity='.6';progress(true);
    api('POST',{url:u,workspace:ws()}).then(function(j){past.unshift(j.check);res.innerHTML=report(j.check);drawHist();},function(err){msg.innerHTML='<div class=tw-err>'+esc(err.message)+'</div>';})
      .then(function(){progress(false);b.disabled=false;b.style.opacity='';});});
  el.addEventListener('click',function(e){var h=e.target.closest('.rc-hist button');if(h){var c=past[+h.getAttribute('data-i')];if(c){res.innerHTML=report(c);f.u.value=c.url;}return;}
    var t=e.target.closest('.rc-q>button');if(t){var box=t.parentNode,on=!box.hasAttribute('data-open');box.toggleAttribute('data-open',on);t.setAttribute('aria-expanded',String(on));}});
}
T.add([],{recommend:mount});
})();
