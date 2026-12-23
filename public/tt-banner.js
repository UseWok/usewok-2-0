(function(){
var d = document;
function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    var parts = dateStr.split('-');
    if (parts.length === 3) {
      var dt = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2], 12, 0, 0));
      if (!isNaN(dt)) {
        return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
      }
    }
  } catch(e){}
  return dateStr;
}

function mountBanner() {
  var c = window.ttConfig && ttConfig.maintenance;
  if (!c || !c.active || !c.date) return;
  // a past maintenance window is never announced
  if (c.date < new Date(Date.now() - 864e5).toISOString().slice(0, 10)) return;
  var key = 'uw-maint-closed:' + c.date + ':' + (c.start_time || '08:00') + ':' + (c.end_time || '08:30');
  try {
    if (localStorage.getItem(key)) return;
  } catch(e){}

  // every section of the workspace (Home, Explorer, Strategist, Boards…) has its own shell: each one shows the banner
  var mains = [].slice.call(d.querySelectorAll('main[data-testid="workspace-shell"],.app-main')).filter(function(m){
    return !m.parentElement.closest('main[data-testid="workspace-shell"],.app-main') && !m.querySelector(':scope>[data-testid="application banner"]');
  });
  if (!mains.length) return;

  var dateFormatted = formatDate(c.date);
  var start = c.start_time || '08:00';
  var end = c.end_time || '08:30';
  var tz = c.timezone || 'UTC';

  var banner = d.createElement('div');
  banner.setAttribute('data-slot', 'alert');
  banner.setAttribute('data-tone', 'warning');
  banner.setAttribute('data-placement', 'strip');
  banner.setAttribute('role', 'status');
  banner.className = 'flex shrink-0 items-center gap-2 px-3 py-1 bg-warning-background text-warning-background-foreground dark:bg-warning dark:text-warning-foreground application-banner';
  banner.setAttribute('data-testid', 'application banner');
  banner.style.cssText = 'transition:none!important;animation:none!important;';

  banner.innerHTML = '<div class="flex min-w-0 flex-1 items-center justify-center gap-2 py-1 text-caption font-medium">' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-megaphone shrink-0 size-3.5" aria-hidden="true"><path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"></path><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"></path><path d="M8 6v8"></path></svg>' +
    '<p class="min-w-0"><span>Scheduled maintenance on ' + dateFormatted + ', from ' + start + ' to ' + end + ' ' + tz + '. UseWok will be temporarily unavailable during this window.</span></p>' +
    '</div>' +
    '<button data-slot="button" data-variant="ghost" data-size="icon-md" class="ui-button group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap outline-none select-none focus-visible:!shadow-none size-control-sm hover:text-foreground hover:bg-current/10" type="button" aria-label="Close the banner" style="transition:none!important;animation:none!important;">' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="18px" height="18px" viewBox="0 0 18 18" class="size-4" aria-hidden="true"><line x1="14" y1="4" x2="4" y2="14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></line><line x1="4" y1="4" x2="14" y2="14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></line></svg>' +
    '</button>';

  mains.forEach(function(main){
    var b = banner.cloneNode(true);
    // closing it on one page closes it everywhere
    b.querySelector('button').addEventListener('click', function(e){
      e.preventDefault();
      try { localStorage.setItem(key, '1'); } catch(err){}
      [].forEach.call(d.querySelectorAll('[data-testid="application banner"]'), function(x){ x.remove(); });
    });
    main.insertBefore(b, main.firstChild);
  });
}
// sections created later (the Strategist view is built after load) get it too
setInterval(mountBanner, 1500);

if (d.readyState === 'loading') {
  d.addEventListener('DOMContentLoaded', mountBanner);
} else {
  mountBanner();
}
window.addEventListener('uw:config-loaded', mountBanner);
setTimeout(mountBanner, 300);
})();
