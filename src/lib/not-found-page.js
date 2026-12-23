// The site's 404 as a full HTML answer, identical to the NotFound screen, for routes that answer outside React.
const CSS =
  'body{margin:0}.uw-404{font-family:system-ui,"Segoe UI",Roboto,Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji";height:100vh;height:100dvh;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;color:#000}' +
  ".uw-404 h1{display:inline-block;margin:0 20px 0 0;padding:0 23px 0 0;font-size:24px;font-weight:500;vertical-align:top;line-height:49px;border-right:1px solid rgba(0,0,0,.3)}" +
  ".uw-404 h2{display:inline-block;margin:0;font-size:14px;font-weight:400;line-height:49px}" +
  "@media (prefers-color-scheme:dark){.uw-404{background:#000;color:#fff}.uw-404 h1{border-right:1px solid rgba(255,255,255,.3)}}";

const HTML =
  '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<meta name="robots" content="noindex"><title>404: This page could not be found.</title><link rel="icon" href="/favicon-usewok.png?v=1" type="image/png">' +
  `<style>${CSS}</style></head><body><div class="uw-404"><div><h1>404</h1><div style="display:inline-block"><h2>This page could not be found.</h2></div></div></div></body></html>`;

export function notFoundPage() {
  return new Response(HTML, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}