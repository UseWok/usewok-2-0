(function(){
// Admin "coming soon" switch: when on, signed-in non-admin accounts are sent to /coming-soon.
try{var s=window.ttSession&&ttSession(),x=new XMLHttpRequest();x.open('GET','/api/gate',false);
  if(s&&s.access_token)x.setRequestHeader('authorization','Bearer '+s.access_token);x.send();
  if(x.status===200&&JSON.parse(x.responseText).blocked)location.replace('/coming-soon');}catch(e){}
})();
