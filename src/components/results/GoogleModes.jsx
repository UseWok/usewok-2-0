import { Link } from "@tanstack/react-router";

// Your Search Console data, or the full demo of the Google view.
export default function GoogleModes({ demo }) {
  return (
    <div className="rs-gmodes">
      <p>{demo ? "Demo: every Google card filled with an example site, so you see what Search Console brings." : "Google Search, from your Search Console."}</p>
      <nav className="mk-seg" aria-label="Google data">
        <Link to="/workspace/results/google" search={(s) => s} aria-pressed={!demo} aria-current={!demo ? "page" : undefined}>Your data</Link>
        <Link to="/workspace/results/google/demo" search={(s) => s} aria-pressed={demo} aria-current={demo ? "page" : undefined}>Demo</Link>
      </nav>
    </div>
  );
}