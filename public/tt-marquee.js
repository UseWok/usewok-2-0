(function(){
// "Trusted by" logos: the copied page kept the scroll duration measured on a 1440px desktop, so wherever the logos
// are smaller (tablet, phone) the band crawled. The duration now follows the band's real width: same speed everywhere.
var REF=44125.89405187867,REF_H=44,REF_M=28; // desktop: 2.75em logos, .875em margins, 16px type
[].forEach.call(document.querySelectorAll('[data-marquee=group] [data-marquee-list]'),function(list){
  var logos=[].slice.call(list.querySelectorAll('.marquee_logo')),ar=logos.map(function(l){var im=l.querySelector('img'),m=im&&/width="(\d+(?:\.\d+)?)"[^>]*height="(\d+(?:\.\d+)?)"/.exec(decodeURIComponent(im.getAttribute('src')||''));return m?m[1]/m[2]:1;});
  var ref=ar.reduce(function(s,a){return s+REF_H*a+REF_M;},0);if(!logos.length||!ref)return;
  function fit(){var cs=getComputedStyle(logos[0]),h=parseFloat(cs.height)||REF_H,m=(parseFloat(cs.marginLeft)||0)+(parseFloat(cs.marginRight)||0);
    var w=ar.reduce(function(s,a){return s+h*a+m;},0);list.style.setProperty('--marquee-duration',Math.round(REF*w/ref)+'ms');}
  fit();var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,200);});
});
})();
