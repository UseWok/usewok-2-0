(function(){
  function q(s,r){return (r||document).querySelector(s);}
  function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function en(el){return (window.ttEn?window.ttEn(el):el.textContent).trim();}
  function go(p){if(window.ttGo)window.ttGo(p);}
  function toast(title,desc){if(window.ttToast)return ttToast(title);var tv=document.getElementById('tt-toasts'),tp=document.getElementById('tt-tpl-toast');if(!tv||!tp)return;
    var t=tp.content.firstElementChild.cloneNode(true);var a=q('[data-slot="toast-title"]',t),b=q('[data-slot="toast-description"]',t);if(a)a.textContent=title;if(b)b.textContent=desc;
    t.style.opacity='0';t.style.transform='translateY(10px) scale(.98)';tv.appendChild(t);
    requestAnimationFrame(function(){requestAnimationFrame(function(){t.style.opacity='';t.style.transform='';});});
    var kill=function(){t.style.opacity='0';t.style.transform='translateY(6px) scale(.98)';setTimeout(function(){t.remove();},220);};
    var c=q('[data-slot="toast-close"]',t);if(c)c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();kill();});setTimeout(kill,6000);}

  // ---------- Usage / API ----------
  var useP=document.getElementById('tt-portal-settings-usage'),apiP=document.getElementById('tt-portal-settings-api'),mcpP=document.getElementById('tt-portal-settings-mcp');
  document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
    if(t.closest('[data-testid="usage buy tracker pack"]')){e.preventDefault();e.stopPropagation();go({modal:'upgrade'});return;}
    if(t.closest('[data-testid="api-settings-subscription-required-cta"]')){e.preventDefault();e.stopPropagation();go({modal:'settings-billing'});return;}
    if(t.closest('[data-testid="settings mcp credits link"]')){e.preventDefault();e.stopPropagation();go({modal:'settings-usage'});return;}
  },true);

  // ---------- MCP ----------
  if(mcpP){
    var URL='https://api.usewok.io/v1/mcp';
    var AUTH=function(n){return ['Authorize with your UseWok account',n+' opens usewok.io. Log in and approve the scopes.'];};
    var DONE=function(n){return ['All done',"UseWok's tools now appear in "+n+'.'];};
    var STEPS={
      claude:{n:'Claude',s:[['Open Claude, then Settings, then Connectors','Click Add custom connector, then name it UseWok.'],['Paste the UseWok MCP URL','Claude reads the OAuth manifest by itself. No client ID, no secret, no JSON to edit.',URL],AUTH('Claude'),DONE('Claude')]},
      'claude-code':{n:'Claude Code',s:[['Add the server from your terminal','Run this once, in any folder. Claude Code keeps it for every project.','claude mcp add --transport http usewok '+URL],['Run /mcp inside Claude Code','Pick usewok in the list, then Authenticate.'],AUTH('Claude Code'),DONE('Claude Code')]},
      codex:{n:'Codex',s:[['Add the server to Codex','Run this once in your terminal.','codex mcp add usewok --url '+URL],['Log in to UseWok','Codex opens usewok.io. Log in and approve the scopes.','codex mcp login usewok'],DONE('Codex')]},
      cursor:{n:'Cursor',s:[['Open Cursor Settings, then MCP','Click Add new MCP server to open mcp.json.'],['Paste this configuration','Cursor detects the OAuth manifest on its own.','{"mcpServers":{"usewok":{"url":"'+URL+'"}}}'],AUTH('Cursor'),DONE('Cursor')]},
      other:{n:'your tool',s:[['Add a remote MCP server','Pick the streamable HTTP transport in your tool settings.'],['Paste the UseWok MCP URL','OAuth is discovered automatically. No client ID, no secret.',URL],AUTH('Your tool'),DONE('your tool')]}
    };
    var ol=q('#settings-mcp-setup ol',mcpP),title=q('#settings-mcp-setup [data-slot="settings-group-title"]',mcpP);
    var lis=qa(':scope > li',ol);var tPlain=lis[0].cloneNode(true),tCopy=lis[2].cloneNode(true),tLast=lis[lis.length-1].cloneNode(true);
    STEPS.chatgpt={n:'ChatGPT',orig:lis.map(function(l){return l.cloneNode(true);})};
    var render=function(key){var d=STEPS[key];title.textContent='Setup for '+(key==='other'?'other tools':d.n);ol.innerHTML='';
      if(d.orig){d.orig.forEach(function(l){ol.appendChild(l.cloneNode(true));});return;}
      d.s.forEach(function(st,i){var last=i===d.s.length-1;var li=(last?tLast:(st[2]?tCopy:tPlain)).cloneNode(true);
        var spans=qa(':scope > span',li);var num=spans[spans.length-1];if(num)num.textContent=String(i+1);
        var ps=qa(':scope > div > p',li);if(ps[0])ps[0].firstChild.nodeValue=st[0];if(ps[1])ps[1].textContent=st[1];
        var cf=q('[data-slot="copy-field"]',li);
        if(st[2]){if(!cf&&last){var src=q('[data-slot="copy-field"]',tCopy).cloneNode(true);q(':scope > div',li).appendChild(src);cf=src;}
          if(cf){cf.setAttribute('aria-label',st[0]);q('[data-slot="copy-field-value"]',cf).textContent=st[2];}}
        else if(cf)cf.remove();
        ol.appendChild(li);});};
    var cards=qa('[data-slot="choice-card"]',mcpP);
    var pick=function(card){cards.forEach(function(c){var on=c===card;c.setAttribute('aria-checked',on?'true':'false');c.tabIndex=on?0:-1;
      if(on){c.setAttribute('data-checked','');c.removeAttribute('data-unchecked');c.setAttribute('data-composite-item-active','');}
      else{c.removeAttribute('data-checked');c.setAttribute('data-unchecked','');c.removeAttribute('data-composite-item-active');}
      var inp=c.nextElementSibling;if(inp&&inp.type==='radio')inp.checked=on;});
      var b=q('[data-new-badge]',card);if(b)b.remove();
      render(card.nextElementSibling.value);try{localStorage.setItem('tt-mcp-client',card.nextElementSibling.value);}catch(x){}};
    cards.forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();pick(c);});
      c.addEventListener('keydown',function(e){var i=cards.indexOf(c),n=null;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=cards[(i+1)%cards.length];if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=cards[(i-1+cards.length)%cards.length];if(n){e.preventDefault();pick(n);n.focus();}});});
    try{var sv=localStorage.getItem('tt-mcp-client');if(sv&&sv!=='chatgpt'){var sc=cards.filter(function(c){return c.nextElementSibling.value===sv;})[0];if(sc)pick(sc);}}catch(x){}
    mcpP.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-slot="copy-field-action"]');
      if(b){e.preventDefault();e.stopPropagation();var v=q('[data-slot="copy-field-value"]',b.closest('[data-slot="copy-field"]')).textContent;
        var done=function(){var L=qa('.icon-morph-layer',b);if(L.length>1){L[0].removeAttribute('data-shown');L[1].setAttribute('data-shown','true');}
          b.setAttribute('data-copy-state','copied');var tn=b.lastChild;if(tn&&tn.nodeType===3)tn.nodeValue='Copied';
          var live=b.nextElementSibling;if(live)live.textContent='Copied';
          clearTimeout(b.__t);b.__t=setTimeout(function(){if(L.length>1){L[1].removeAttribute('data-shown');L[0].setAttribute('data-shown','true');}b.setAttribute('data-copy-state','idle');if(tn&&tn.nodeType===3)tn.nodeValue='Copy';if(live)live.textContent='';},1600);};
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(done,function(){fallback();done();});else{fallback();done();}
        function fallback(){var ta=document.createElement('textarea');ta.value=v;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(x){}ta.remove();}
        return;}
      var c=e.target.closest&&e.target.closest('#settings-mcp-connections button');
      if(c){e.preventDefault();e.stopPropagation();var g=q('#settings-mcp-connect',mcpP);g.scrollIntoView({behavior:'smooth',block:'start'});var a=q('[data-slot="choice-card"][aria-checked="true"]',mcpP);if(a)setTimeout(function(){a.focus();},300);}
    });
  }

  // Account security actions are handled by the signed-in settings controller.
})();
