(function(){
var d=document;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function go(p){if(window.ttGo)ttGo(p);}

fetch('/tt-parts/parts.html?v=5').then(function(r){return r.text();}).then(function(html){
  var box=d.createElement('div');box.innerHTML=html;
  qa('style',box).forEach(function(s){d.head.appendChild(s);});
  var anchor=d.getElementById('tt-view-boards')||d.getElementById('tt-view-home');
  qa('template',box).forEach(function(t){
    if(t.hasAttribute('data-tt-ftcard')){window.ttFtCard=t.innerHTML;return;}
    var v=t.getAttribute('data-tt-view');
    if(v){var w=d.createElement('div');w.innerHTML=t.innerHTML;var m=w.firstElementChild;anchor.parentNode.insertBefore(m,anchor.nextSibling);anchor=m;return;}
    var p=t.getAttribute('data-tt-portal');
    if(p){var w2=d.createElement('div');w2.innerHTML=t.innerHTML;d.body.appendChild(w2.firstElementChild);}
  });
  personalize();
  d.dispatchEvent(new Event('tt-parts'));window.ttPartsReady=true;
  go({});
});

// ---------- referral details follow the current workspace ----------
// UW + 5 characters + 1 check character, so mistyped codes are caught locally
var AL='0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function chk(b){var s=0;for(var i=0;i<b.length;i++)s+=AL.indexOf(b[i])*(i+3);return AL[s%AL.length];}
function refCode(id){var s=String(id||'usewok'),h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h>>>=0;var b='';for(var k=0;k<5;k++){b+=AL[h%AL.length];h=Math.floor(h/AL.length);}return 'UW'+b+chk(b);}
window.ttRefCode=refCode;
window.ttRefValid=function(c){return /^UW[0-9A-HJ-NP-Z]{6}$/.test(c)&&chk(c.slice(2,7))===c[7];};
function code(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return refCode(w&&w.id);}
window.ttRefPersonalize=function(){personalize();};
// the link is rebuilt each time the window opens, after a language or theme change
(function(){var r=d.getElementById('tt-portal-referral');if(r)new MutationObserver(function(){if(r.style.display!=='none')personalize();}).observe(r,{attributes:true,attributeFilter:['style']});})();
function personalize(){var r=d.getElementById('tt-portal-referral');if(!r)return;var c=code();
  // the link opens this app's own invitation page, carrying the workspace code
  // and the language and theme chosen here, so the invitation opens the same way: /invite/<code>-<lang>-<l|d>
  var lg='en';try{lg=(localStorage.getItem('tt-lang')||'en').slice(0,2);}catch(e){}
  var link=location.origin+'/invite/'+c.toLowerCase()+'-'+lg+'-'+(d.documentElement.classList.contains('dark')?'d':'l'),RX=/(https?:\/\/[^\s"'<>]*?)?\/?invite\/[\w-]+/;
  qa('input',r).forEach(function(i){if(/invite\//.test(i.value))i.value=link;else if(/^(TT|UW)[A-Z0-9]{4,}$/.test(i.value))i.value=c;});
  var w=d.createTreeWalker(r,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){var v=n.nodeValue;
    if(/invite\/[\w-]+/.test(v))n.nodeValue=v.replace(RX,link);else if(/^\s*(TT|UW)[A-Z0-9]{4,}\s*$/.test(v))n.nodeValue=c;}}

// ---------- generic behaviours for the extracted parts ----------
function inParts(t){return t.closest('#tt-portal-referral,#tt-portal-whatsnew,#tt-portal-affverify,#tt-view-affiliate');}
function copyVal(btn){var c=btn.closest('[data-slot=copy-field]')||btn.parentElement,i=q('input,textarea',c);return i?i.value:(q('[data-slot=copy-field-value]',c)||c).textContent.trim();}
function flash(btn){btn.setAttribute('data-copy-state','copied');var w=d.createTreeWalker(btn,NodeFilter.SHOW_TEXT),n,keep=[];
  if(btn._keep)return;
  while((n=w.nextNode())){var en=window.ttEnText?ttEnText(n):n.nodeValue;if(/^\s*Copy/.test(en)){keep.push([n,en]);n.nodeValue=en.replace(/Copy( link| code)?/,'Copied');}}
  btn._keep=keep;clearTimeout(btn._t);btn._t=setTimeout(function(){btn.removeAttribute('data-copy-state');keep.forEach(function(k){k[0].nodeValue=k[1];});btn._keep=null;},1600);}
addEventListener('click',function(e){var t=e.target;if(!t.closest||!inParts(t))return;
  var tab=t.closest('[role=tab]');
  if(tab){var tl=tab.closest('[role=tablist]'),tabs=qa('[role=tab]',tl),ix=tabs.indexOf(tab),root=inParts(tab),panels=qa('[role=tabpanel]',root);
    tabs.forEach(function(x,i){var on=i===ix;x.setAttribute('aria-selected',on?'true':'false');x.toggleAttribute('data-active',on);x.toggleAttribute('data-selected',on);x.tabIndex=on?0:-1;});
    panels.forEach(function(p,i){p.hidden=i!==ix;});return;}
  var cp=t.closest('[data-slot=copy-field-action],[aria-label^="Copy"]');
  if(cp){e.preventDefault();var v=copyVal(cp);if(navigator.clipboard)navigator.clipboard.writeText(v);flash(cp);return;}
  var b=t.closest('button,a');if(!b)return;var txt=b.textContent.trim();
  if(/^I already applied/i.test(txt)){e.preventDefault();go({modal:'affverify'});return;}
  var ac=b.getAttribute('aria-controls'),pn=ac&&d.getElementById(ac);
  if(pn&&b.hasAttribute('aria-expanded')&&!b.closest('[role=tablist]')){e.preventDefault();var o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o?'true':'false');
    b.toggleAttribute('data-panel-open',o);pn.hidden=!o;pn.toggleAttribute('data-open',o);pn.toggleAttribute('data-closed',!o);}
},true);
})();
