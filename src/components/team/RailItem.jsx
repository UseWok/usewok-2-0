import { Link } from "@tanstack/react-router";

// One row of the original Defense rail (public/tt-parts/df-tv.html, mode-on / mode-off), class for class.
const BASE = "flex h-9 w-full items-center gap-2 overflow-hidden rounded-lg px-3 text-left text-body leading-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-brand";
const ON = `${BASE} font-medium text-foreground`;
const OFF = `${BASE} text-muted-foreground transition-colors hover:bg-muted hover:text-foreground`;
const TX = "tt-dfn-tx whitespace-nowrap transition-[translate,opacity] duration-quick motion-reduce:transition-none";

export const legacyIcon = (k) => (typeof window !== "undefined" && window.ttDfIcons ? window.ttDfIcons.svg(k, "size-4.5") : "");

export default function RailItem({ on, live, icon, mark, label, ...link }) {
  return (
    <Link {...link} aria-current={on ? "page" : undefined} aria-pressed={on} className={on ? ON : OFF} data-df-ag=""
      data-dfa-host="" data-live={live || undefined} data-anim={live ? "loop" : undefined} title={label}>
      {mark
        ? <span className="tt-dfn-ic" dangerouslySetInnerHTML={{ __html: `${legacyIcon(mark)}<i class="tt-dfn-dot"></i>` }} />
        : <span className="tt-dfn-ic">{icon}<i className="tt-dfn-dot" /></span>}
      <span className={TX}>{label}</span>
    </Link>
  );
}

export { OFF as RAIL_OFF, TX as RAIL_TX };