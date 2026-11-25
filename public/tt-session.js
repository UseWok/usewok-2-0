(function(){
// Keeps the sign-in alive on the saved pages: the stored session is refreshed with its refresh token when the
// access token has expired, so coming back hours later never looks signed out. Only a real "Sign out" ends it.
var URL_='https://c--3e10f524-518b-425a-aeeb-e64123024237-prod.lovable.cloud',KEY_='sb_publishable_yozPKTYPcZsmu6Sq6livEQ_8ypZvVCg';
function find(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var raw=localStorage.getItem(k)||'',b=raw.indexOf('base64-')===0,v=b?atob(raw.slice(7)):raw;
  var s=JSON.parse(v);if(s&&s.user&&s.user.id)return {k:k,b:b,s:s};}}}catch(e){}return null;}
window.ttSession=function(){var f=find();if(!f)return null;var s=f.s;
  if(s.expires_at&&s.expires_at*1000>Date.now()+60000)return s;
  if(!s.refresh_token)return s;
  try{var x=new XMLHttpRequest();x.open('POST',URL_+'/auth/v1/token?grant_type=refresh_token',false);
    x.setRequestHeader('apikey',KEY_);x.setRequestHeader('content-type','application/json');x.send(JSON.stringify({refresh_token:s.refresh_token}));
    if(x.status===200){var n=JSON.parse(x.responseText);if(n&&n.access_token){if(!n.expires_at)n.expires_at=Math.floor(Date.now()/1000)+(n.expires_in||3600);
      var j=JSON.stringify(n);localStorage.setItem(f.k,f.b?'base64-'+btoa(j):j);return n;}}
    else if(x.status===400||x.status===401){localStorage.removeItem(f.k);return null;}
  }catch(e){}return s;};
window.ttToken=function(){var s=window.ttSession();return s&&s.access_token||'';};
})();
