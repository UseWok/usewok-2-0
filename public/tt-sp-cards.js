(function(){
// The cards of a day: the article as it will look on its platform, then one card per social echo, as the post itself.
var S;function s(){return S||(S=window.ttSP);}
function status(it,c){var k=c.st(it);return '<span class=tt-sp-chip data-s='+k+'><i class=tt-sp-sd aria-hidden=true></i><b>'+s().esc(c.STL[k])+'</b><span class=tt-sp-chip__m> · '+it.time+'</span></span>';}
function acts(it,c,kind,n){var I=s().I,o='';if(c.st(it)==='rev')o+='<button type=button class="tt-sp-rb tt-sp-rb--ok" data-act=approve aria-label="Approve" title="Approve">'+I.ok+'</button>';
  return '<span class=tt-sp-acts>'+o+'<button type=button class=tt-sp-rb data-act=menu aria-haspopup=menu aria-expanded=false aria-label="More actions" data-kind='+kind+(n?' data-n='+n:'')+'>'+I.more+'</button></span>';}
function art(it,c){var X=s(),m=X.M(),a=X.article(it,c),e=X.esc;
  return '<article class="tt-sp-card" data-kind=art tabindex=0 aria-label="Open the article '+e(it.title)+'"><div class=tt-sp-meta>'+status(it,c)+'<span class=tt-sp-chip>Article · '+a.read+' min</span></div>'+
    '<div class=tt-sp-bar><span><img alt src="/models/'+it.model+'.png">Answers on '+e(m.MOD[it.model])+'</span><b>~'+(it.vol>=1e3?(Math.round(it.vol/100)/10+'K').replace('.0K','K'):it.vol)+' asks/mo</b></div>'+
    feat(it,c,c.dlogo(it.dest))+
    '<footer class=tt-sp-ft><span class=tt-sp-who><img alt src="'+e(c.dlogo(it.dest))+'"><span><b>'+e(m.DEST[it.dest])+'</b><small>'+e(X.slot(it,c.D))+'</small></span></span>'+acts(it,c,'art')+'</footer></article>';}
// in the day panel a card shows only the featured image; the full post stays for the preview modal
function feat(it,c,badge){return '<section class="tt-sp-pv tt-sp-pv--f">'+s().cover(it,c)+'<img class=tt-sp-pv__n alt src="'+s().esc(badge)+'"></section>';}
function post(it,c,n,full){var X=s(),m=X.M(),e=X.esc,t=it.echo&&it.echo[n]||it.title,h='@'+(c.slug||'brand').replace(/-/g,'');
  return '<article class="tt-sp-card" data-kind=echo data-n='+n+' tabindex=0 aria-label="Open the '+e(m.NET[n])+' echo"><div class=tt-sp-meta>'+status(it,c)+'<span class=tt-sp-chip>Echo</span></div>'+
    (!full?feat(it,c,'/models/'+n+'.svg'):'<section class=tt-sp-pv><div class=tt-sp-post data-n='+n+'><div class=tt-sp-post__h><img alt src="'+e(c.logo)+'"><span><b>'+e(c.brand)+'</b><small>'+(n==='linkedin'?'Company · '+it.time:e(h)+' · '+it.time)+'</small></span><img class=tt-sp-post__n alt src="/models/'+n+'.svg"></div>'+
      '<p>'+e(t)+'</p><span class=tt-sp-post__l>'+X.cover(it,c)+'<span><small>'+e(X.link(it,c).split('/')[0])+'</small><b>'+e(it.title)+'</b></span></span></div></section>')+
    '<footer class=tt-sp-ft><span class=tt-sp-who><img alt src="/models/'+n+'.svg"><span><b>'+e(m.NET[n])+'</b><small>Echo of the article</small></span></span>'+acts(it,c,'echo',n)+'</footer></article>';}
window.ttSPCards={art:art,post:post};
})();
