(function(){
// Affiliates hero: the dot grid is drawn live, and dots near the pointer swell and drift away from it smoothly.
var d=document;
function init(){var A=d.getElementById('tt-view-affiliate'),h=A&&A.querySelector('[data-tt-hero]');if(!h||h._dots)return;h._dots=1;
  var box=h.parentNode,c=d.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  h.style.display='none';box.insertBefore(c,h);
  var ctx=c.getContext('2d'),W=0,H=0,dpr=1,G=26,R=1.15,RAD=150,col='#888',mx=-9999,my=-9999,tx=-9999,ty=-9999,s=0,ts=0,raf=0;
  function color(){col=getComputedStyle(box).color;}
  function size(){var r=box.getBoundingClientRect();if(!r.width)return;dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);color();kick();}
  function draw(){raf=0;mx+=(tx-mx)*.16;my+=(ty-my)*.16;s+=(ts-s)*.1;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle=col;
    var ox=(W%G)/2+G/2,cols=Math.ceil(W/G)+1,rows=Math.ceil(H/G)+1;
    for(var j=0;j<rows;j++){var y=j*G+G/2,fade=Math.max(0,1-y/H*1.05);if(fade<=0)continue;
      for(var i=0;i<cols;i++){var x=ox+i*G-G/2,dx=x-mx,dy=y-my,dist=Math.sqrt(dx*dx+dy*dy),r=R,px=x,py=y,a=.26*fade;
        if(s>.002&&dist<RAD){var f=1-dist/RAD;f=f*f*(3-2*f)*s;r=R+f*1.3;a=Math.min(1,a+f*.45*fade);if(dist>.01){px+=dx/dist*f*6;py+=dy/dist*f*6;}}
        ctx.globalAlpha=a;ctx.beginPath();ctx.arc(px,py,r,0,6.2832);ctx.fill();}}
    if(Math.abs(tx-mx)>.3||Math.abs(ty-my)>.3||Math.abs(ts-s)>.003)kick();}
  function kick(){if(!raf)raf=requestAnimationFrame(draw);}
  A.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,inside=x>=0&&y>=0&&x<=r.width&&y<=r.height;
    if(s<.01){mx=x;my=y;}tx=x;ty=y;ts=inside?1:0;kick();},{passive:true});
  A.addEventListener('pointerleave',function(){ts=0;kick();});
  if(window.ResizeObserver)new ResizeObserver(size).observe(box);else addEventListener('resize',size);
  new MutationObserver(function(){color();kick();}).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
  new MutationObserver(function(){if(A.style.display!=='none')size();}).observe(A,{attributes:true,attributeFilter:['style']});
  size();}
if(window.ttPartsReady)init();else d.addEventListener('tt-parts',init);
})();
