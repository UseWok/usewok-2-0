// The original site's 404: the plain "404 | This page could not be found." screen, light or dark with the system.
const CSS =
  "body{margin:0}.uw-404{font-family:system-ui,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif,\"Apple Color Emoji\",\"Segoe UI Emoji\";height:100vh;height:100dvh;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;color:#000}" +
  ".uw-404 h1{display:inline-block;margin:0 20px 0 0;padding:0 23px 0 0;font-size:24px;font-weight:500;vertical-align:top;line-height:49px;border-right:1px solid rgba(0,0,0,.3)}" +
  ".uw-404 h2{display:inline-block;margin:0;font-size:14px;font-weight:400;line-height:49px}" +
  "@media (prefers-color-scheme:dark){.uw-404{background:#000;color:#fff}.uw-404 h1{border-right:1px solid rgba(255,255,255,.3)}}";

export function NotFound() {
  return (
    <div className="uw-404">
      <style>{CSS}</style>
      <div>
        <h1>404</h1>
        <div style={{ display: "inline-block" }}>
          <h2>This page could not be found.</h2>
        </div>
      </div>
    </div>
  );
}