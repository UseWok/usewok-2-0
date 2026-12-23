// Temporary diagnostic (removed after the check): runs a few real clicks and prints what happened.
(function(){
var d=document,log=[],q=function(s){return d.querySelector(s);};
function st(){var s=window.ttState||{};return 'view='+s.view+' modal='+s.modal;}
function rect(s){var e=q(s);if(!e)return s+' MISSING';var r=e.getBoundingClientRect();return s+' '+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' vis='+(getComputedStyle(e).visibility)+' op='+getComputedStyle(e).opacity;}
function top(x,y){var e=d.elementFromPoint(x,y),s=[];for(var i=0;e&&i<3;i++,e=e.parentElement)s.push(e.tagName.toLowerCase()+(e.getAttribute('data-testid')?'['+e.getAttribute('data-testid')+']':'')+(e.id?'#'+e.id:''));return x+','+y+' '+s.join('<');}
function click(s){var e=typeof s==='string'?q(s):s;if(!e){log.push('click '+s+' MISSING');return;}
  var r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=d.elementFromPoint(x,y);
  log.push('click '+(typeof s==='string'?s:e.textContent.trim().slice(0,30))+' hit='+(t===e||e.contains(t)?'self':(t&&t.tagName+'['+(t.getAttribute('data-testid')||t.className)+']')));
  ['pointerdown','mousedown','pointerup','mouseup'].forEach(function(n){(t||e).dispatchEvent(new (n.indexOf('pointer')===0?PointerEvent:MouseEvent)(n,{bubbles:true,cancelable:true,clientX:x,clientY:y,button:0,pointerType:'mouse'}));});
  (t||e).click();}
var steps=[
 function(){log.push('start '+st());click('[data-testid="sidebar account trigger"]');},
 function(){log.push('after account trigger: '+st());log.push(rect('#tt-portal-account [data-testid="account menu"]'));click('[data-testid="account menu usage"]');},
 function(){log.push('after usage: '+st());log.push(rect('#tt-portal-settings-usage')||'');ttGo({modal:null});},
 function(){click('[data-testid="sidebar account trigger"]');},
 function(){click('[data-testid="account menu help"]');},
 function(){log.push('after help: '+st());var subs=[].slice.call(d.querySelectorAll('[data-tt-acc-sub],.tt-acc-sub'));log.push('help submenus='+subs.length+' '+subs.map(function(x){var r=x.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height);}).join(' | '));
   log.push(top(520,820));log.push(top(450,700));ttGo({modal:null});},
 function(){click('[data-testid="home referral button"]');},
 function(){log.push('after referral: '+st());log.push(rect('#tt-portal-referral [role=dialog]'));var tabs=d.querySelectorAll('#tt-portal-referral [role=tab]');log.push('ref tabs='+tabs.length);if(tabs[1])click(tabs[1]);},
 function(){var tabs=d.querySelectorAll('#tt-portal-referral [role=tab]');log.push('tab1 selected='+(tabs[1]&&tabs[1].getAttribute('aria-selected')));log.push(rect('#tt-portal-referral [role=dialog]'));ttGo({modal:null});},
 function(){var b=[].slice.call(d.querySelectorAll('button,[role=button],a')).filter(function(x){return /Play guided demo/i.test(x.textContent);})[0];log.push('demo btn '+(b?b.tagName+'['+(b.getAttribute('data-testid')||'')+']':'MISSING'));if(b)click(b);},
 function(){log.push('after demo: '+st()+' tour='+(!!q('[data-tt-tour],.tt-tour,[data-demo-tour]')));log.push(top(450,450));click('[data-testid="workspace nav strategist"]');},
 function(){log.push('after nav strategist: '+st());}
];
var i=0;function next(){if(i<steps.length){try{steps[i++]();}catch(e){log.push('STEP ERR '+e.message);}setTimeout(next,900);}else show();}
function show(){var b=d.createElement('pre');b.style.cssText='position:fixed;z-index:2147483647;left:0;top:0;right:0;max-height:100vh;overflow:auto;background:#fff;color:#000;font:11px/1.35 monospace;padding:8px;white-space:pre-wrap;pointer-events:none';
  b.textContent='ERR:\n'+(window.__zzErr||[]).join('\n')+'\n\n'+log.join('\n');d.body.appendChild(b);}
next();
})();
