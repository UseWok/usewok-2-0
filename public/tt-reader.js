(function(){
 const html=document.documentElement;
 let choice=new URLSearchParams(location.search).get('lang');
 try{choice=choice||localStorage.getItem('tt-lang')}catch{}
 const selected=(choice||navigator.language||'en').slice(0,2).toLowerCase();
 const lang=['fr','de','es','pt','it','zh','nl'].includes(selected)?selected:'en';
 window.uwReader={lang,translate};
 if(lang!=='en'){
  html.lang=lang;html.setAttribute('data-reading','');
  const style=document.createElement('style');style.textContent='html[data-reading] body{visibility:hidden!important}html[data-reading]:before{content:"";position:fixed;inset:0;margin:auto;width:24px;height:24px;border:2px solid #8884;border-top-color:#7c5cff;border-radius:50%;animation:readerSpin 1s linear infinite}@keyframes readerSpin{to{transform:rotate(360deg)}}';document.head.append(style);
  setTimeout(()=>html.removeAttribute('data-reading'),8500);
 }
 async function translate(target,keys,map){
  if(!window.Translator)return;
  const opts={sourceLanguage:'en',targetLanguage:target};
  if(await Translator.availability(opts)!=='available')return;
  const engine=await Translator.create(opts);
  try{for(const k of keys){
   if(!html.hasAttribute('data-reading')&&document.documentElement.lang.slice(0,2)!==target)break;
   const keep=k.match(/https?:\/\/\S+|\b(?:UseWok|LinkedIn|WordPress|Framer|Shopify|Webflow|Wix|Google|GitHub|Sanity|Mastodon|Bluesky|Pinterest|TikTok|Instagram|Facebook|Bing|Ghost|[\w.-]+_[\w.-]+)\b|\d+/g)||[];
   if(keep.includes(k))continue;
   const text=(await engine.translate(k)).trim();if(text&&keep.every(s=>text.includes(s)))map[k]=text;
  }}finally{engine.destroy()}
 }
})();