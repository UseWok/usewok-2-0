(function(){
// Technical SEO › Crawlability: the 54 AI crawlers, how robots.txt treats each one (its own rules or the global ones),
// filtered by platform, type and status, sorted by any column. A status opens the rules that apply to the crawler.
if(window.ttRdBots)return;
var U=window.ttRd,esc=U.esc,I=U.I;
var TYPES=[['userQuery','User Query'],['training','Training'],['search','Search'],['other','Other']];
var TLAB={userQuery:'User Query',training:'Training',search:'Search',other:'Other'};
// a group heading explained in the dark tooltip
function grp(t,tip){return '<div role=row class=tt-rd-bgr><span class=tt-rd-bgt data-tip="'+esc(tip)+'" tabindex=0>'+t+I.info+'</span></div>';}
var STATUS={allowed:['Allowed','green'],partial:['Partial','yellow'],blocked:['Blocked','red']};
var ORDER={allowed:0,partial:1,blocked:2},TI={userQuery:0,training:1,search:2,other:3};
function list(x){var f=x.bf,L=(x.a.crawl||[]).map(function(b,i){return Object.assign({i:i},b);});
  L=L.filter(function(b){return (!f.type||b.type===f.type)&&(!f.status||b.status===f.status)&&(!f.plat||b.platform===f.plat);});
  var k=f.sort&&f.sort.k,dir=f.sort&&f.sort.dir||1;
  if(k)L.sort(function(a,b){var p=k==='status'?ORDER[a.status]-ORDER[b.status]:k==='type'?TI[a.type]-TI[b.type]:String(a[k]).localeCompare(String(b[k]),'en',{sensitivity:'base'});return p*dir||a.i-b.i;});
  return L;}
function platforms(x){var o={};(x.a.crawl||[]).forEach(function(b){o[b.platform]=1;});return Object.keys(o).sort();}
function menus(x){return {type:[['','All bot types']].concat(TYPES),status:[['','All statuses'],['allowed','Allowed'],['partial','Partial'],['blocked','Blocked']],
  plat:[['','All platforms']].concat(platforms(x).map(function(p){return [p,p];}))};}
function combo(x,k){var M=menus(x)[k],cur=M.filter(function(m){return m[0]===x.bf[k];})[0]||M[0];
  return '<button type=button class=tt-rd-cb data-rd=menu data-m='+k+' aria-haspopup=menu'+(x.bf[k]?' data-on':'')+'><span>'+esc(cur[1])+'</span>'+I.down+'</button>';}
function th(x,k,t){var s=x.bf.sort||{},on=s.k===k;return '<button type=button role=columnheader class=tt-rd-bth data-rd=bsort data-k='+k+' aria-sort='+(on?(s.dir>0?'ascending':'descending'):'none')+'>'+t+I.sort+'</button>';}
function rowHtml(b,n){var s=STATUS[b.status];
  return '<div role=row class=tt-rd-btr><div role=cell class=tt-rd-bn>'+n+'</div><div role=cell class=tt-rd-bu>'+U.logo(b.logo,'',16)+'<span>'+esc(b.ua)+'</span></div>'+
    '<div role=cell>'+U.badge(esc(TLAB[b.type]||b.type),'gray','tt-rd-bb')+'</div><div role=cell class=tt-rd-bp>'+esc(b.platform)+'</div>'+
    '<div role=cell><button type=button class="tt-rd-badge tt-rd-bb tt-rd-sb" data-c='+s[1]+' data-rd=rules data-ua="'+esc(b.ua)+'" aria-label="Open robots.txt rules for '+esc(b.ua)+'"><span>'+s[0]+(b.code?' \u00b7 '+b.code:'')+'</span></button></div></div>';}
function render(x){var all=x.a.crawl||[],L=list(x),restricted=all.filter(function(b){return b.status!=='allowed';}).length,open=all.length-restricted;
  var own=L.filter(function(b){return !b.global;}),glob=L.filter(function(b){return b.global;}),n=0;
  var body=(own.length?grp('Own rules','These crawlers are named in their own group of your robots.txt (User-agent: BotName), so the rules written for them apply instead of the global ones.')+own.map(function(b){return rowHtml(b,++n);}).join(''):'')+
    (glob.length?grp('Following global rules','robots.txt has no group for these crawlers, so they follow the rules written for every crawler (User-agent: *).')+glob.map(function(b){return rowHtml(b,++n);}).join(''):'');
  return '<div class=tt-rd-bh><h2 class=tt-rd-h3>'+esc(x.me.n)+': '+restricted+' bot'+(restricted===1?'':'s')+' with restrictions, '+open+' fully open</h2>'+
    '<p class=tt-rd-sub>Which AI crawlers can reach '+esc(x.a.domain)+', read from its robots.txt and tested against the server.</p></div>'+
    '<div class=tt-rd-fb>'+combo(x,'plat')+combo(x,'type')+combo(x,'status')+'<span class=tt-rd-fc>'+L.length+' of '+all.length+'</span></div>'+
    '<div class="tt-rd-card tt-rd-info"><div class=tt-rd-bsc><div role=table class=tt-rd-btbl><div role=row class=tt-rd-bthr><div role=columnheader class=tt-rd-bn>#</div>'+th(x,'ua','Bot')+th(x,'type','Bot type')+th(x,'platform','Platform')+th(x,'status','Status')+'</div>'+
    '<div role=rowgroup>'+(body||'<p class=tt-rd-none>No crawler matches these filters.</p>')+'</div></div></div></div>';}
function rules(x,ua){var b=(x.a.crawl||[]).filter(function(z){return z.ua===ua;})[0];if(!b)return '';
  return '<p class=tt-rd-pt>'+U.logo(b.logo,'',16)+'<b>'+esc(b.ua)+'</b></p><p class=tt-rd-ps>'+(b.code?'The server refuses this crawler (HTTP '+b.code+').':b.group?(b.global?'Follows the rules written for every crawler (User-agent: *)':'Has its own group in robots.txt (User-agent: '+esc(b.ua)+')'):'robots.txt sets no rule for it.')+'</p>'+
    (b.rules&&b.rules.length?'<pre class=tt-rd-pre>'+b.rules.map(esc).join('\n')+'</pre>':'');}
window.ttRdBots={render:render,menus:menus,rules:rules};
})();
