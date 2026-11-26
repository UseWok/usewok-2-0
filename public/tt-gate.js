(function(){
// Admin "coming soon" switch: when on, signed-in non-admin accounts are sent to /coming-soon.
try{var s=window.ttSession&&ttSession(),h=s&&s.access_token?{authorization:'Bearer '+s.access_token}:{};
  // The loading curtain already hides the page: check access without freezing HTML parsing, images or scripts.
  fetch('/api/gate',{headers:h,cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(g){if(g&&g.blocked)location.replace('/coming-soon');}).catch(function(){});
}catch(e){}
})();
