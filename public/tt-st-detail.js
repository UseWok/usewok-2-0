(function(){
// The content drawer owns previews. Calendar day selection stays here.
// A calendar day with several contents shows them in the List view, filtered to that day.
var ST=window.ttST;if(!ST)return;var S=ST.S;
function key(t){var x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}

var base=ST.match;
ST.match=function(c){if(!base(c))return false;return !S.day||key(ST.when(c))===S.day;};
ST.openDay=function(k){S.day=k;var t=document.querySelector('[data-st-tab="strategy"]');if(t)t.click();S.day=k;ST.repaint();};
// leaving the List view or changing folder drops the day filter
document.addEventListener('click',function(e){if(!S.day)return;if(e.target.closest('.tt-st2 [data-st-tab],.tt-st2 [data-st-folder],.tt-st2 [data-st-view]')&&e.isTrusted)S.day='';},true);
})();
