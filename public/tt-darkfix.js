(function(){
// Dark theme: the button tokens the original design only set for light mode.
// Hover text on grey buttons (Hidden, Filters…) and the hover of violet buttons (Explore brands…) now stay readable and on-brand.
var s=document.createElement('style');s.id='tt-darkfix';
s.textContent='html.dark{--secondary-foreground:var(--foreground);--accent-foreground:var(--foreground);--brand-solid-hover:color-mix(in oklch,var(--brand) 86%,#fff);--brand-hover:color-mix(in oklch,var(--brand) 86%,#fff)}'+
  'html.dark [data-testid="explorer hidden button"]:hover,html.dark [data-testid="explorer hidden button"][data-tt-on]{color:var(--foreground)!important}';
document.head.appendChild(s);
})();
