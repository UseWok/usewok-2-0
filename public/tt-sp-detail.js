(function(){
// The full preview of a planned article: on the left, the page exactly as readers will see it on its platform
// (or the social posts); on the right, its details, outline, echoes and quality checks, then approval when human review is on.
var d=document,el=null,ov=null,st=null,back=null;
function E(s){return ttSP.esc(s);}
function stage(){var it=st.it,c=st.c,S=ttSP,m=S.M(),a=S.article(it,c);
  if(st.tab==='echoes')return '<div class=tt-sp-feed>'+it.nets.map(function(n){return ttSPCards.post(it,c,n,1).replace(/<footer[\s\S]*<\/footer>/,'').replace('class="tt-sp-card"','class="tt-sp-card tt-sp-card--flat"').replace(' tabindex=0','');}).join('')+'</div>';
  var body=a.sections.map(function(s,i){var h='<section id=tt-sp-s'+i+'><h2 data-e=h'+i+'>'+E(s.h)+'</h2>'+(s.p||[]).map(function(p,j){return '<p data-e=p'+i+'-'+j+'>'+E(p)+'</p>';}).join('');
    if(s.fig)h+=S.figure(s.fig,c,it);
    if(s.list)h+='<ol>'+s.list.map(function(l){return '<li><b>'+E(l[0])+'.</b> '+E(l[1])+'</li>';}).join('')+'</ol>';
    if(s.faq)h+=s.faq.map(function(f){return '<details open><summary>'+E(f[0])+'</summary><p>'+E(f[1])+'</p></details>';}).join('');return h+'</section>';}).join('');
  return '<article class=tt-sp-doc data-d='+it.dest+'><div class=tt-sp-doc__bar><img alt src="'+E(c.dlogo(it.dest))+'"><span>'+E(S.link(it,c))+'</span></div>'+
    '<div class=tt-sp-doc__in><p class=tt-sp-doc__hint>Click any text to edit it</p><h1 data-e=t>'+E(a.title)+'</h1><p class=tt-sp-doc__dek data-e=k>'+E(a.dek)+'</p>'+
    '<div class=tt-sp-doc__by><img alt src="'+E(c.logo)+'"><span><b>'+E(c.brand)+'</b><small>'+E(S.date(it,c.D))+' · '+a.read+' min read</small></span></div>'+S.cover(it,c,1)+
    '<blockquote>'+S.I.q+'<span>Asked to '+E(m.MOD[it.model])+' about '+(it.vol>=1e3?Math.round(it.vol/100)/10+'K':it.vol)+' times a month<b>“'+E(it.q)+'”</b></span></blockquote>'+body+'</div></article>';}
// your own edits of the article text, kept per article in this browser
var EDK='tt-sp-edits',ED={};try{ED=JSON.parse(localStorage.getItem(EDK)||'{}')||{};}catch(e){}
function edKey(){return st.c.D.y+'-'+st.c.D.m+'-'+st.it.i;}
function saveEd(x){var k=edKey();(ED[k]=ED[k]||{})[x.getAttribute('data-e')]=x.textContent;try{localStorage.setItem(EDK,JSON.stringify(ED));}catch(e){}}
function row(k,v){return '<div class=tt-sp-row><dt>'+k+'</dt><dd>'+v+'</dd></div>';}
function side(){var it=st.it,c=st.c,S=ttSP,m=S.M(),a=S.article(it,c),k=c.st(it),t=st.tab;
  if(t==='article')return '<ol class=tt-sp-toc>'+a.sections.map(function(s,i){return '<li><button type=button data-go='+i+'><span>'+(i+1)+'</span>'+E(s.h)+'</button></li>';}).join('')+'</ol>'+
    '<div class=tt-sp-tags>'+a.tags.map(function(x){return '<span>'+E(x)+'</span>';}).join('')+'</div><button type=button class=tt-sp-btn data-act=copyart>'+S.I.copy+'Copy article</button>';
  if(t==='echoes')return it.nets.map(function(n){return '<div class=tt-sp-ech><div><img alt src="/models/'+n+'.svg"><b>'+E(m.NET[n])+'</b><small>Same slot · '+it.time+'</small><button type=button class=tt-sp-rb data-act=copyecho data-n='+n+' aria-label="Copy the '+E(m.NET[n])+' post">'+S.I.copy+'</button></div><p>'+E(it.echo&&it.echo[n]||'')+'</p></div>';}).join('');
  if(t==='quality'){var q=S.quality(it),avg=Math.round(q.reduce(function(s,x){return s+x[1];},0)/q.length);
    return '<div class=tt-sp-score><b>'+avg+'</b><span>Quality score<small>Checked by the Writer before scheduling</small></span></div>'+q.map(function(x){return '<div class=tt-sp-q><div><b>'+E(x[0])+'</b><span>'+x[1]+'</span></div><i><s style="--w:'+x[1]+'%"></s></i><small>'+E(x[2])+'</small></div>';}).join('');}
  return '<dl class=tt-sp-dl>'+row('Status','<span class=tt-sp-chip data-s='+k+'><i class=tt-sp-sd></i><b>'+E(c.STL[k])+'</b></span>')+row('Goes live',E(S.slot(it,c.D)))+
    row('Platform','<span class=tt-sp-ic><img alt src="'+E(c.dlogo(it.dest))+'">'+E(m.DEST[it.dest])+'</span>')+row('Answers','<span class=tt-sp-ic><img alt src="/models/'+it.model+'.png">'+E(m.MOD[it.model])+'</span>')+
    row('Named first today','<span class=tt-sp-ic><img alt src="/brands/'+it.rival+'.png">'+E(m.RIV[it.rival])+'</span>')+row('Demand','~'+(it.vol>=1e3?Math.round(it.vol/100)/10+'K':it.vol)+' asks/mo')+
    row('Length',a.words+' words · '+a.read+' min')+row('Echoes',it.nets.map(function(n){return '<img class=tt-sp-mini alt="'+E(m.NET[n])+'" title="'+E(m.NET[n])+'" src="/models/'+n+'.svg">';}).join(''))+'</dl>'+
    '<div class=tt-sp-qq><small>Target question</small><p>“'+E(it.q)+'”</p></div>';}
function foot(){var it=st.it,c=st.c,S=ttSP,k=c.st(it);
  if(k==='rev')return '<div class=tt-sp-fa><button type=button class="tt-sp-btn tt-sp-btn--pri" data-act=approve>'+S.I.ok+'Approve</button></div>';
  return '<p class=tt-sp-fs data-s='+k+'><i class=tt-sp-sd></i>'+(k==='pub'?'Published '+E(S.date(it,c.D))+' at '+it.time:'Scheduled, goes live '+E(S.slot(it,c.D)))+'</p>';}
function draw(keep){var S=ttSP,stg=el.querySelector('.tt-sp-stage'),y=stg.scrollTop;
  el.querySelector('.tt-sp-dtabs').innerHTML=[['details','Details'],['article','Article'],['echoes','Echoes'],['quality','Quality']].map(function(t){return '<button type=button role=tab aria-selected='+(st.tab===t[0])+' data-tab='+t[0]+'>'+t[1]+'</button>';}).join('');
  if(!keep){stg.innerHTML=stage();stg.scrollTop=0;var ed=ED[edKey()]||{};
    [].forEach.call(stg.querySelectorAll('[data-e]'),function(x){x.contentEditable='plaintext-only';x.spellcheck=true;var v=ed[x.getAttribute('data-e')];if(v!=null)x.textContent=v;});}else stg.scrollTop=y;
  el.querySelector('.tt-sp-body').innerHTML=side();el.querySelector('.tt-sp-foot').innerHTML=foot();}
function close(){if(!el)return;ttSPMenu.close();var a=el,b=ov;el=ov=null;a.removeAttribute('data-on');b.removeAttribute('data-on');setTimeout(function(){a.remove();b.remove();},220);st.redraw&&st.redraw();back&&back.focus&&back.focus({preventScroll:true});}
function open(it,c,tab,redraw){var S=ttSP,I=S.I,m=S.M();if(el)close();st={it:it,c:c,tab:tab||'details',redraw:redraw,note:false};back=d.activeElement;
  ov=d.createElement('div');ov.className='tt-sp-ov tt-sp-ov--top';el=d.createElement('div');el.className='tt-sp-modal';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',it.title);el.tabIndex=-1;
  el.innerHTML='<div class=tt-sp-stage></div><aside class=tt-sp-side><header class=tt-sp-sideh><img alt src="'+E(c.dlogo(it.dest))+'"><span><b>'+E(c.brand)+'</b><small>'+E(m.DEST[it.dest])+' · '+E(S.date(it,c.D))+'</small></span>'+
    '<button type=button class=tt-sp-rb data-act=link aria-label="Copy link" title="Copy link">'+I.link+'</button><button type=button class=tt-sp-rb data-act=menu aria-haspopup=menu aria-expanded=false aria-label="More actions">'+I.more+'</button><button type=button class=tt-sp-x data-act=close aria-label=Close>'+I.x+'</button></header>'+
    '<div class=tt-sp-dtabs role=tablist aria-label="Preview"></div><div class=tt-sp-body></div><footer class=tt-sp-foot></footer></aside>';
  d.body.appendChild(ov);d.body.appendChild(el);draw();requestAnimationFrame(function(){ov.setAttribute('data-on','');el.setAttribute('data-on','');el.focus({preventScroll:true});});
  ov.addEventListener('click',close);
  var svT;el.addEventListener('input',function(e){var x=e.target.closest&&e.target.closest('[data-e]');if(!x)return;clearTimeout(svT);svT=setTimeout(function(){saveEd(x);},250);});
  el.addEventListener('focusout',function(e){var x=e.target.closest&&e.target.closest('[data-e]');if(x){saveEd(x);S.toast('Saved');}});
  el.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.closest&&e.target.closest('h1[data-e],h2[data-e]')){e.preventDefault();e.target.blur();}});
  el.addEventListener('click',function(e){var t=e.target.closest('[data-tab],[data-act],[data-go]');if(!t)return;
    if(t.hasAttribute('data-tab')){var was=st.tab;st.tab=t.getAttribute('data-tab');draw((was==='echoes')===(st.tab==='echoes'));return;}
    if(t.hasAttribute('data-go')){var s=el.querySelector('#tt-sp-s'+t.getAttribute('data-go'));s&&s.scrollIntoView({behavior:'smooth',block:'start'});return;}
    var a=t.getAttribute('data-act');
    if(a==='close')close();else if(a==='link')S.copy('https://'+S.link(it,c),'Link copied');else if(a==='copyart')S.copy(S.plain(it,c),'Article copied');
    else if(a==='copyecho'){var n=t.getAttribute('data-n');S.copy(S.echo(it,c,n),m.NET[n]+' post copied');}
    else if(a==='menu')ttSPMenu.open(t,ttSPDay.items(it,c,st.tab==='echoes'?'echo':'art',it.nets[0],function(){draw(1);}).filter(function(x,i){return i>0;}));
    else if(a==='approve'){c.approve(it);draw(1);}});}
addEventListener('keydown',function(e){if(e.key==='Escape'&&el&&!ttSPMenu.isOpen()){e.preventDefault();e.stopImmediatePropagation();close();}},true);
window.ttSPDetail={open:open,close:close,isOpen:function(){return !!el;}};
})();
