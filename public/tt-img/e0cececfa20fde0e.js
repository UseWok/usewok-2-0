(function(){
  function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  // ---------- billing period tabs + rolling prices ----------
  // price per month for each billing period, in the visitor's currency (shared with the pricing page)
  var UP=window.uwPricing,SYM=UP?UP.symbol:'$';
  var PRICES=UP?{starter:UP.plans.starter.per,professional:UP.plans.pro.per,business:UP.plans.business.per}:{starter:[89,75,62],professional:[169,143,118],business:[299,254,209]};
  var PER={en:'/ mo',fr:'/ mois',es:'/ mes',pt:'/ mês',de:'/ Monat',nl:'/ mnd',it:'/ mese',zh:'/ 月'};
  var NOTES={en:['billed monthly','billed quarterly','billed yearly'],fr:['facturé chaque mois','facturé chaque trimestre','facturé chaque année'],es:['facturado mensualmente','facturado trimestralmente','facturado anualmente'],pt:['cobrado mensalmente','cobrado trimestralmente','cobrado anualmente'],de:['monatlich abgerechnet','vierteljährlich abgerechnet','jährlich abgerechnet'],nl:['maandelijks gefactureerd','per kwartaal gefactureerd','jaarlijks gefactureerd'],it:['fatturato mensilmente','fatturato trimestralmente','fatturato annualmente'],zh:['按月计费','按季度计费','按年计费']};
  var cur=0;try{cur=+localStorage.getItem('tt-period')||0;}catch(e){}
  function lang(){var l='';try{l=localStorage.getItem('tt-lang')||'';}catch(e){}
    l=(l||document.documentElement.lang||'en')+'';l=l.slice(0,2).toLowerCase();return PER[l]?l:'en';}
  function note(){return NOTES[lang()][cur]||NOTES[lang()][0];}
  function applyLabels(){
    qa('[data-testid^="billing plan "]').forEach(function(sec){
      qa('span',sec).forEach(function(x){if(!x.children.length&&/^\//.test(x.textContent.trim()))x.textContent=PER[lang()];});
      var box=sec.querySelector('[class*="@container/price"]');
      if(box){var ps=qa(':scope > p',box);if(ps.length>1)ps[ps.length-1].textContent=note();}
    });
  }
  var ON='bg-background text-foreground shadow-raised'.split(' '),OFF='text-muted-foreground hover:text-foreground'.split(' ');
  function roll(wrap,val){
    var digits=String(val).split(''),cols=qa(':scope > span.inline-block',wrap),tpl=cols[0];
    while(cols.length<digits.length){var c=tpl.cloneNode(true);c.firstChild.style.transform='translateY(0em)';cols[cols.length-1].after(c);cols.push(c);}
    while(cols.length>digits.length){var r=cols.shift();r.remove();}
    var sr=wrap.querySelector('.sr-only');if(sr)sr.textContent=SYM+val;
    var sy=wrap.querySelector(':scope > span[aria-hidden]:not(.inline-block)');if(sy)sy.textContent=SYM;
    void wrap.offsetWidth;
    cols.forEach(function(c,i){c.firstChild.style.transitionDelay=(40*(i+1))+'ms';c.firstChild.style.transform='translateY(-'+digits[i]+'em)';});
  }
  function setPeriod(tabs,idx){cur=idx;
    qa('[role="tab"]',tabs).forEach(function(b,i){var on=i===idx;b.setAttribute('aria-selected',on?'true':'false');
      ON.forEach(function(c){b.classList.toggle(c,on);});OFF.forEach(function(c){b.classList.toggle(c,!on);});});
    var root=tabs.closest('[data-base-ui-portal]')||tabs.closest('[id^="tt-portal-"]')||document;
    Object.keys(PRICES).forEach(function(k){qa('[data-testid="billing plan '+k+'"]',root).forEach(function(sec){
      // the pricing page's figures (running promotion included) so both always show the same price
      var TP=window.ttPlans&&window.ttPlans[k==='professional'?'pro':k],v=TP?TP.price[idx]:PRICES[k][idx];
      var w=sec.querySelector('.sr-only');w=w&&w.parentNode;if(w)roll(w,v);
      });});
    applyLabels();
    try{localStorage.setItem('tt-period',idx);}catch(e){}
  }
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-testid="billing-period-tabs"] [role="tab"]');if(!b)return;
    e.preventDefault();e.stopPropagation();var tabs=b.parentNode;setPeriod(tabs,qa('[role="tab"]',tabs).indexOf(b));},true);
  document.addEventListener('keydown',function(e){var b=e.target.closest&&e.target.closest('[data-testid="billing-period-tabs"] [role="tab"]');if(!b||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;
    e.preventDefault();var t=qa('[role="tab"]',b.parentNode),i=(t.indexOf(b)+(e.key==='ArrowRight'?1:2))%3;setPeriod(b.parentNode,i);t[i].focus();});
  var sv=0;try{sv=+localStorage.getItem('tt-period')||0;}catch(e){}
  qa('[data-testid="billing-period-tabs"]').forEach(function(t){setPeriod(t,sv);});
  new MutationObserver(applyLabels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  // ---------- profile: display name (max 32) and username (3 to 32) ----------
  var dn=document.querySelector('#settings-profile-display-name input'),un=document.querySelector('#settings-profile-username input');
  if(dn&&un){
    var st=function(i){return i.parentNode.querySelector('[role="status"]');};
    var hint=function(i){return i===dn?'Characters remaining: '+Math.max(0,32-dn.value.length)+'/32':'Choose a username between 3 and 32 characters.';};
    var unDesc=un.closest('[data-slot="settings-row"]').querySelector('label').parentNode.querySelector('p');
    var syncUrl=function(){var v=un.value.trim();if(unDesc)unDesc.textContent=v?'app.usewok.io/u/'+v:'Used in your personal URL.';};
    var msg=function(i,t,bad){var s=st(i);if(!s)return;var saved=!!t&&!bad;s.textContent=t||hint(i);s.classList.add('text-caption');s.classList.toggle('text-destructive',!!bad);s.classList.toggle('text-muted-foreground',!bad);
      if(bad)i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid');clearTimeout(i.__t);if(saved)i.__t=setTimeout(function(){s.textContent=hint(i);},2000);};
    var oldName=dn.value;
    var applyName=function(n){if(!n||n===oldName)return;
      // the rebuilt settings window opens with an empty field: there is no previous name to replace, and
      // splitting every text on '' would insert the new name between each of its letters
      if(!oldName){oldName=n;return;}
      var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var x,list=[];
      var f1=oldName.split(' ')[0],n1=n.split(' ')[0];
      while((x=w.nextNode())){if(x.parentNode.closest('#tt-portal-settings-profile,script,style'))continue;var v=x.nodeValue;if(v.indexOf(oldName)>=0||(f1&&v.trim()===f1))list.push(x);}
      list.forEach(function(x){x.nodeValue=x.nodeValue.trim()===f1?x.nodeValue.replace(f1,n1):x.nodeValue.split(oldName).join(n);});oldName=n;};
    try{var a=localStorage.getItem('tt-display-name'),b=localStorage.getItem('tt-username');if(a){dn.value=a;applyName(a);}if(b)un.value=b;}catch(e){}
    un.setAttribute('minlength','3');
    var vDn=function(){var v=dn.value.trim();if(!v){msg(dn,'Display name is required.',1);return false;}if(v.length>32){msg(dn,'32 characters maximum.',1);return false;}msg(dn,'');return true;};
    var vUn=function(){var v=un.value.trim();if(!v){msg(un,'');return true;}
      if(v.length<3){msg(un,'At least 3 characters.',1);return false;}if(v.length>32){msg(un,'32 characters maximum.',1);return false;}
      if(!/^[a-zA-Z0-9_.-]+$/.test(v)){msg(un,'Letters, numbers, dots, dashes and underscores only.',1);return false;}msg(un,'');return true;};
    var saveDn=function(){if(!vDn())return;var v=dn.value.trim();dn.value=v;if(v===(localStorage.getItem('tt-display-name')||oldName))return;try{localStorage.setItem('tt-display-name',v);}catch(e){}applyName(v);msg(dn,'Saved');};
    var saveUn=function(){if(!vUn())return;var v=un.value.trim();un.value=v;if(v===(localStorage.getItem('tt-username')||''))return;try{localStorage.setItem('tt-username',v);}catch(e){}msg(un,'Saved');};
    dn.addEventListener('input',vDn);un.addEventListener('input',function(){un.value=un.value.replace(/\s/g,'');vUn();syncUrl();});
    msg(dn,'');msg(un,'');syncUrl();
    dn.addEventListener('blur',saveDn);un.addEventListener('blur',saveUn);
    [dn,un].forEach(function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();i.blur();}});});
  }
})();
