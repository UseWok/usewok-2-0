(function(){
// Sections that are not open yet: greyed, not clickable, with the same "Soon" tag as Academy (styles in #tt-tabs-css).
// Community roadmap in the account menu, and MCP, Members and API in the settings.
var SEL='[data-testid="account menu community roadmap"],[data-testid="settings dialog nav mcp"],[data-testid="settings dialog nav members"],[data-testid="settings dialog nav api"]';
var st=document.createElement('style');
st.textContent='[data-testid^="settings dialog nav"][data-tt-soon] .tt-soon-b{background:color-mix(in oklch,var(--brand,#a594ff) 18%,transparent);color:var(--brand-ink,#7c5cff)}'+
  'html.dark [data-testid^="settings dialog nav"][data-tt-soon] .tt-soon-b{color:#cbbdff}';
document.head.appendChild(st);
function mark(){[].forEach.call(document.querySelectorAll(SEL.split(',').map(function(s){return s+':not([data-tt-soon])';}).join(',')),function(a){
  a.setAttribute('data-tt-soon','');a.setAttribute('aria-disabled','true');a.removeAttribute('href');a.tabIndex=-1;
  a.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();},true);
  var b=document.createElement('span');b.className='tt-soon-b';b.textContent='Soon';a.appendChild(b);});}
mark();new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});
})();
