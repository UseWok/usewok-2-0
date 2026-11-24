(function(){
// "Analyze Any Brand & Competitor" mini screen: the AI logos in place of the shop ones.
var c=document.currentScript.closest('.shop_item');if(!c)return;
function img(src,el){var i=document.createElement('img');i.src=src;i.alt='';i.className=el.getAttribute('class')||'';
  i.style.cssText='width:14px;height:14px;object-fit:contain;flex:none;border-radius:3px';el.replaceWith(i);return i;}
// top left of the window: your logo
var top=c.querySelector('.illu_product__sidebar>.icon img');if(top){top.src='/ai/mini.png';top.style.objectFit='cover';top.style.borderRadius='30%';top.parentNode.style.borderRadius='30%';top.parentNode.style.overflow='hidden';}
// LLM score rows: ChatGPT, Gemini, Nvidia
var rows=c.querySelectorAll('.illu_analyze_score');
if(rows[0]){var s=rows[0].querySelector('svg');if(s)img('/models/chatgpt.png',s);}
if(rows[1]){var s2=rows[1].querySelector('svg');if(s2)img('/models/gemini.png',s2);}
if(rows[2]){var lab=rows[2].querySelector('[data-i18n-freeze]');if(lab)img('/ai/nvidia.png',lab);
  var star=rows[2].querySelector('.icon');if(star)star.remove();}
// top authority sources
var L=['substack','medium','reddit','x','tiktok','youtube','linkedin','bluesky'];
[].forEach.call(c.querySelectorAll('.illu_analyze_product img'),function(i,k){if(!L[k])return;i.src='/ai/'+L[k]+(L[k]==='substack'?'.png':'.webp');i.alt=L[k];i.removeAttribute('style');i.style.objectFit='cover';});
})();
