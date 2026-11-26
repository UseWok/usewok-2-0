(function(){
// Affiliate page: the revenue simulator, and the three step visuals redrawn in UseWok colours
// (referral link, sharing channels, payout). Drawn in container units so they scale as one picture.
var d=document,V='#a594ff';

// ---------- revenue simulator: 299 × 20% = 59.80, displayed as 60 per referred one-time pack sale ----------
var g=d.querySelector('[data-affi=group]');
if(g){var w=g.querySelector('[data-range=wrapper]'),i=g.querySelector('[data-range=input]'),tt=g.querySelector('[data-range=tooltip-text]'),
  n=g.querySelector('[data-affi=affiliate-number]'),rv=g.querySelector('[data-affi=affiliate-revenue-monthly]'),PER=60;
  function up(){var v=+i.value,mx=+i.max||500;w.style.setProperty('--value',v);w.style.setProperty('--percent',v/mx*100);
    if(tt)tt.textContent=v;if(n)n.textContent=v;if(rv)rv.textContent=String(v*PER);}
  i.addEventListener('input',up);up();}

// ---------- step visuals ----------
var YT='<svg viewBox="0 0 24 24" aria-hidden=true><path fill="#FF0000" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8z"/><path fill="#fff" d="M9.75 15.1V8.9L15.2 12z"/></svg>';
var IG='<svg viewBox="0 0 24 24" aria-hidden=true><defs><radialGradient id=tt-ig cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#tt-ig)"/><rect x="6" y="6" width="12" height="12" rx="3.6" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.9" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.6" cy="7.4" r="1.05" fill="#fff"/></svg>';
var V1='<div class=tt-av><div class=tt-av1><div class=tt-av-lb>Your referral link</div><div class=tt-av1-box><span>https://usewok.com/</span><b>via?=antoine</b></div></div></div>';
var V2='<div class=tt-av><div class=tt-av2>'+
  '<svg class=tt-av2-ln viewBox="0 0 100 100" preserveAspectRatio=none aria-hidden=true><path d="M50 43V74M24 61V82H43M76 61V82H57" fill=none stroke="#e6e6e6" stroke-width="1" vector-effect=non-scaling-stroke /></svg>'+
  '<span class=tt-av2-l style="left:24%;top:26%">Youtube</span><span class=tt-av2-l style="left:50%;top:9%">Short</span><span class=tt-av2-l style="left:76%;top:26%">X</span>'+
  '<i class=tt-av2-n style="left:24%;top:48%">'+YT+'</i><i class=tt-av2-n style="left:50%;top:31%">'+IG+'</i><i class=tt-av2-n style="left:76%;top:48%"><img src="/models/x.svg" alt=""></i>'+
  '<i class=tt-av2-b><img src="/logo.png" alt="UseWok"></i></div></div>';
var V3='<div class=tt-av><div class=tt-av3><div class=tt-av3-c><span class=tt-av-lb>Pending</span><b>€56</b></div><div class=tt-av3-c><span class=tt-av-lb>Available</span><b>€1,674</b></div><div class=tt-av3-btn>Payout</div></div></div>';
var vis=[].slice.call(d.querySelectorAll('.affi_process__visual'));
[V1,V2,V3].forEach(function(h,k){if(vis[k])vis[k].innerHTML=h;});

var st=d.createElement('style');st.textContent=
  '.affi_process__visual{container-type:inline-size;position:relative}'+
  '.tt-av{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#0f0f10;font-family:inherit}'+
  '.tt-av-lb{font-size:3.9cqw;line-height:1.2;color:#8a8a8a;font-weight:400}'+
  // 1. referral link
  '.tt-av1{display:flex;flex-direction:column;align-items:center;gap:3.6cqw;margin-top:-2cqw}'+
  '.tt-av1-box{display:flex;align-items:center;gap:1cqw;padding:1.6cqw 1.6cqw 1.6cqw 3.3cqw;border-radius:2.7cqw;background:#fff;box-shadow:0 0 0 1px rgba(15,15,16,.06),0 1.2cqw 2.8cqw -.6cqw rgba(15,15,16,.16);font-size:4.7cqw;line-height:1.2;white-space:nowrap}'+
  '.tt-av1-box span{color:#2a2a2a}.tt-av1-box b{padding:.9cqw 1.7cqw;border-radius:1.4cqw;background:'+V+';color:#0f0f10;font-weight:500}'+
  // 2. channels
  '.tt-av2{position:absolute;inset:0}.tt-av2-ln{position:absolute;inset:0;width:100%;height:100%}'+
  '.tt-av2-l{position:absolute;transform:translate(-50%,-50%);font-size:3.4cqw;line-height:1;color:#555;white-space:nowrap}'+
  '.tt-av2-n{position:absolute;transform:translate(-50%,-50%);width:14cqw;height:14cqw;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(15,15,16,.05),0 .8cqw 2cqw -.6cqw rgba(15,15,16,.14);display:flex;align-items:center;justify-content:center}'+
  '.tt-av2-n svg,.tt-av2-n img{width:6.6cqw;height:6.6cqw;display:block;object-fit:contain}'+
  '.tt-av2-b{position:absolute;left:50%;top:82%;transform:translate(-50%,-50%);width:15.5cqw;height:15.5cqw;border-radius:4cqw;background:#fff;box-shadow:0 0 0 1px rgba(15,15,16,.06),0 1cqw 2.4cqw -.6cqw rgba(15,15,16,.18);display:flex;align-items:center;justify-content:center}'+
  '.tt-av2-b img{width:9cqw;height:9cqw;border-radius:22.5%;object-fit:contain;display:block}'+
  // 3. payout
  '.tt-av3{display:flex;align-items:flex-end;gap:3.3cqw;padding:3.3cqw;border-radius:3.3cqw;background:#fff;box-shadow:0 0 0 1px rgba(15,15,16,.05),0 1.2cqw 3cqw -.8cqw rgba(15,15,16,.14)}'+
  '.tt-av3-c{display:flex;flex-direction:column;gap:2cqw}.tt-av3-c b{display:block;min-width:21cqw;padding:2.3cqw 3.9cqw;border-radius:2.2cqw;background:#f3f3f4;font-size:3.9cqw;line-height:1.2;font-weight:500;color:#111}'+
  '.tt-av3-btn{padding:2.3cqw 4.4cqw;border-radius:2.2cqw;background:'+V+';color:#0f0f10;font-size:3.9cqw;line-height:1.2;font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}'+
  // the simulator track, in violet
  '[data-range=wrapper]{--gr-green:linear-gradient(135deg,#b8a9ff 0%,#8b5cf6 100%);--gr-glass:radial-gradient(67.03% 104.76% at 50.3% 0%,rgba(255,255,255,.04) 0%,rgba(255,255,255,0) 100%),rgba(255,255,255,.04)}'+
  '.affi__card .flex-row.between{justify-content:space-between}';
d.head.appendChild(st);
})();
