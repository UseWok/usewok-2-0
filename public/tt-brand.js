(function(){
// General settings: "Customize" opens the workspace's brand card (logo, name, slogan, description, site,
// keywords) and every change shows at once in the sidebar and the pages; a danger zone deletes the workspace.
// Profile settings: "Close my account" asks for the account's email before closing it.
var d=document,G=d.getElementById('tt-portal-settings-general');if(!window.ttWS||!window.ttConfirm)return;
function q(s,r){return (r||d).querySelector(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var st=d.createElement('style');st.textContent=
'.tt-br{max-width:520px}.tt-br .tt-cf__s{gap:18px}'+
'.tt-br__logo{display:flex;align-items:center;gap:12px}.tt-br__logo img,.tt-br__logo span{width:48px;height:48px;border-radius:12px;object-fit:cover;flex:none;box-shadow:0 0 0 1px var(--border)}'+
'.tt-br__logo span{display:grid;place-items:center;background:var(--secondary);font-weight:600;font-size:16px}'+
'.tt-br__g{display:grid;gap:14px}@media (min-width:560px){.tt-br__g{grid-template-columns:1fr 1fr}.tt-br__w{grid-column:1/-1}}'+
'.tt-br textarea{box-sizing:border-box;width:100%;min-height:76px;resize:vertical;border-radius:8px;border:1px solid var(--input);background:var(--background);color:var(--foreground);padding:8px 10px;font:inherit;font-size:13px;line-height:1.45;outline:none;transition:border-color .15s,box-shadow .15s}'+
'.tt-br textarea:hover{border-color:color-mix(in oklch,var(--input),var(--foreground) 18%)}.tt-br textarea:focus-visible{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklch,var(--ring) 22%,transparent)}'+
'.tt-br__h{font-size:11px;color:var(--muted-foreground)}'+
'.tt-br__k{display:flex;flex-wrap:wrap;gap:6px}.tt-br__k span{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;background:var(--secondary);font-size:11px;font-weight:500}'+
'.tt-br .tt-cf__b[data-v=main]{background:var(--brand-solid);color:var(--brand-solid-foreground,#fff)}.tt-br .tt-cf__b[data-v=main]:hover{background:var(--brand-solid-hover,var(--brand-solid))}';
d.head.appendChild(st);

function ws(){return ttWS.cur&&ttWS.cur();}
function logoHtml(w){return w.logo?'<img src="'+esc(w.logo)+'" alt="">':'<span>'+esc(ttWS.ini?ttWS.ini(w.name):(w.name||'?')[0])+'</span>';}
function field(id,l,v,o){o=o||{};return '<div class="tt-cf__f'+(o.wide?' tt-br__w':'')+'"><label for=tt-br-'+id+'>'+l+'</label>'+
  (o.area?'<textarea id=tt-br-'+id+' maxlength=400>'+esc(v)+'</textarea>':'<input id=tt-br-'+id+' value="'+esc(v)+'" maxlength='+(o.max||80)+(o.ph?' placeholder="'+o.ph+'"':'')+'>')+(o.hint?'<span class=tt-br__h>'+o.hint+'</span>':'')+'</div>';}
function chips(s){return s.split(',').map(function(x){return x.trim();}).filter(Boolean).slice(0,12).map(function(x){return '<span>'+esc(x)+'</span>';}).join('');}

function customize(){var w=ws();if(!w)return;var b=w.brand||{},prev=d.activeElement,bd=d.createElement('div'),dl=d.createElement('div');
  bd.className='tt-cf-bd';dl.className='tt-cf tt-br';dl.setAttribute('role','dialog');dl.setAttribute('aria-modal','true');dl.setAttribute('aria-labelledby','tt-br-t');dl.tabIndex=-1;
  dl.innerHTML='<div class=tt-cf__s><div class=tt-cf__h><h2 id=tt-br-t>Customize your workspace</h2><p>How your brand is presented across the workspace and to your AI agents.</p></div>'+
    '<div class=tt-br__logo>'+logoHtml(w)+'<button type=button class=tt-cf__b data-v=ghost data-br=logo>Change logo</button></div>'+
    '<div class=tt-br__g>'+field('name','Name',w.name,{max:48})+field('site','Website',b.site,{ph:'https://'})+
    field('slogan','Slogan',b.slogan,{wide:1,max:90,ph:'The short line that sums up your brand'})+field('desc','Description',b.desc,{wide:1,area:1})+
    field('kw','Keywords',b.kw,{wide:1,max:240,ph:'seo, ai visibility, content',hint:'Separate them with commas'})+'<div class="tt-br__k tt-br__w" data-br=chips>'+chips(b.kw||'')+'</div></div></div>'+
    '<div class=tt-cf__ft><button type=button class=tt-cf__b data-v=ghost data-br=close>Close</button><button type=button class=tt-cf__b data-v=main data-br=done>Done</button></div>';
  d.body.appendChild(bd);d.body.appendChild(dl);
  var I=function(id){return q('#tt-br-'+id,dl);},t=0,lg=w.logo;
  // every keystroke is saved and shown straight away in the sidebar and the pages
  function sync(){var w2=ws();if(!w2)return;var n=I('name').value.trim();if(n)w2.name=n;
    w2.brand={site:I('site').value.trim(),slogan:I('slogan').value.trim(),desc:I('desc').value.trim(),kw:I('kw').value};
    q('[data-br=chips]',dl).innerHTML=chips(w2.brand.kw);clearTimeout(t);t=setTimeout(function(){ttWS.save();var gi=q('#settings-general-workspace-name input',G);if(gi&&n)gi.value=n;},120);}
  dl.addEventListener('input',sync);
  // the logo uses the General page's own upload and crop, the card follows it
  var poll=setInterval(function(){var w2=ws();if(w2&&w2.logo!==lg){lg=w2.logo;var box=q('.tt-br__logo',dl);box.firstElementChild.outerHTML=logoHtml(w2);}},400);
  function close(){clearInterval(poll);clearTimeout(t);ttWS.save();bd.removeAttribute('data-on');dl.removeAttribute('data-on');removeEventListener('keydown',key,true);setTimeout(function(){bd.remove();dl.remove();},180);if(prev&&prev.focus)prev.focus();}
  function key(e){if(e.key==='Escape'){e.stopPropagation();close();}}
  addEventListener('keydown',key,true);bd.addEventListener('click',close);
  dl.addEventListener('click',function(e){var x=e.target.closest('[data-br]');if(!x)return;var k=x.getAttribute('data-br');
    if(k==='logo'){var fi=q('#settings-general-workspace-logo input[type=file]',G);if(fi)fi.click();return;}if(k==='close'||k==='done')close();});
  requestAnimationFrame(function(){bd.setAttribute('data-on','');dl.setAttribute('data-on','');I('name').focus();});}

function delWs(){var w=ws();if(!w)return;
  if(ttWS.list&&ttWS.list().length<2){ttConfirm({title:'This is your only workspace',text:'Create another workspace before deleting this one.',cta:'Got it',cancel:'Close'});return;}
  ttConfirm({title:'Delete '+w.name+'?',text:'The workspace, its folders, prompts, articles and settings are deleted for good. Active packs for this workspace end immediately.',note:'This cannot be undone.',match:w.name,label:'Type '+w.name+' to confirm',cta:'Delete workspace',
    onConfirm:function(){if(window.ttDeleteWorkspace)ttDeleteWorkspace(w).catch(function(e){alert(e.message);});}});}

// the two rows are built from the page's own row and buttons, so they match pixel for pixel
function rows(){if(!G||q('[data-tt-br-row]',G))return;var slug=q('#settings-general-workspace-slug',G),outl=q('[data-testid="workspace logo upload"]',G);if(!slug||!outl)return;
  var row=function(title,text,btn,act){var r=d.createElement('div');r.setAttribute('data-slot','settings-row');r.setAttribute('role','group');r.setAttribute('data-tt-br-row','');r.className=slug.className;
    r.innerHTML='<div class="flex min-w-0 flex-1 flex-col gap-0.5"><span class="text-body font-medium text-foreground">'+title+'</span><span class="break-words text-caption text-muted-foreground">'+text+'</span></div><div class="flex w-56 shrink-0 justify-end @max-xl:w-full"></div>';
    var b=btn.cloneNode(false);b.removeAttribute('data-testid');b.removeAttribute('id');b.type='button';b.textContent=act;r.lastElementChild.appendChild(b);return [r,b];};
  var c=row('Customize','Logo, name, slogan, description and keywords of your brand.',outl,'Customize');
  c[1].className=c[1].className.replace('h-control-sm','h-control-lg').replace('rounded-md','rounded-lg');c[1].addEventListener('click',customize);slug.parentNode.appendChild(c[0]);}
// "Customize" now has its own Customization section in the settings (tt-custom.js)
window.ttBrandCustomize=customize;
// the page's own "Remove this workspace" row does the deletion, after typing the workspace's name
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#settings-general-remove-workspace button');if(!b)return;e.preventDefault();e.stopPropagation();delWs();},true);
// the password and session windows open over Security, never behind it
var zs=d.createElement('style');zs.textContent='#tt-portal-settings-password .z-overlay,#tt-portal-settings-revoke-all .z-overlay,#tt-portal-settings-revoke-one .z-overlay{z-index:60!important}';d.head.appendChild(zs);

// closing the account: confirmed with the account's email, then the browser forgets the workspace
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#settings-profile-close-account button');if(!b)return;e.preventDefault();e.stopPropagation();
  var em=(q('#settings-profile-close-account .text-caption')||{}).textContent||'';em=em.trim();
  ttConfirm({title:'Close your account?',text:'Your account and workspaces will be removed. All active packs end immediately; required payment records are retained.',note:'This cannot be undone.',match:em||undefined,label:em?'Type '+em+' to confirm':undefined,cta:'Close my account',
    onConfirm:function(){if(window.ttDeleteAccount)ttDeleteAccount(em).catch(function(e){alert(e.message);});}});},true);
})();
