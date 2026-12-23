(function(){
// Admin "coming soon" switch: when on, signed-in non-admin accounts are sent to /coming-soon.
if(window.ttAuthReady)window.ttAuthReady.then(function(a){if(!a){var back=/[?&]int_(?:start|ok|err)=/.test(location.search)?'?returnTo='+encodeURIComponent(location.pathname+location.search):'';location.replace('/login'+back);return;}if(a.redirect&&new URL(a.redirect,location.href).pathname!==location.pathname)location.replace(a.redirect);},function(e){console.error('Temporary access-check failure; session preserved.',e);});
})();
