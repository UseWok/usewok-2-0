// Keep native browser navigation for article links; the saved page router otherwise cancels it.
(function () {
  window.addEventListener('click', function (event) {
    var link = event.target && event.target.closest && event.target.closest('.rich-text.cc-blog a[href]');
    if (!link) return;
    var href = (link.getAttribute('href') || '').trim();
    if (!href || href.charAt(0) === '#') return;
    var url;
    try { url = new URL(href, location.href); } catch (_) { return; }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
    link.setAttribute('target', '_blank');
    var rel = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
    rel.add('noopener');
    rel.add('noreferrer');
    link.setAttribute('rel', Array.from(rel).join(' '));
    // Do not preventDefault or window.open: native navigation preserves touch and modifier keys.
    event.stopImmediatePropagation();
  }, true);
})();