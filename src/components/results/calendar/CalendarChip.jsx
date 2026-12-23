import { Image } from "@/components/ui/image";
import { cardDate, lines, platformLogo, platformName } from "@/components/results/content-platforms";
import { STATUS, hhmm } from "@/components/results/calendar/calendar-grid";

const SPARK = <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.5l1.5 4.1 4 1.4-4 1.4L8 12.5 6.5 8.4l-4-1.4 4-1.4zM12.6 10.6l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" /></svg>;

// One content in a day: a row of the landing's data card (status dot, grey platform logo that turns to colour, title,
// time) and, on hover or focus, the landing's publishing card itself (mini page with the real cover, date, platforms, tag).
export default function CalendarChip({ c, brand }) {
  const st = STATUS[c.status] || STATUS.planned, logo = platformLogo(c.platforms[0], brand), W = lines(c.id);
  const fallback = (e) => { e.currentTarget.src = "/ai/mini.png"; };
  const tag = c.status === "in_review" ? <span className="cal-ai">{SPARK}Review</span> : st.label;
  const inner = (
    <>
      <i className="cal-dot" style={{ background: st.color }} />
      <img className="cal-logo" src={logo} alt="" width="12" height="12" loading="lazy" decoding="async" onError={fallback} />
      <span className="cal-chip-t">{c.title}</span>
      <time className="cal-chip-h" dateTime={c.at}>{hhmm(c.at)}</time>
      <span className="cal-peek" role="tooltip">
        <span className="cal-vis">
          <span className="cal-pg">
            <span className="cal-pg-h"><img src={logo} alt="" width="14" height="14" loading="lazy" decoding="async" onError={fallback} /><i /></span>
            <span className="cal-pg-cv">{c.image && <Image src={c.image} alt="" loading="lazy" />}</span>
            {W.map((w, k) => <i key={k} className="cal-ln" style={{ width: `${w}%` }} />)}
          </span>
          <span className="cal-kind">{c.kind === "post" ? "Post" : "Article"}</span>
        </span>
        <span className="cal-body">
          <span className="cal-col">
            <span className="cal-t">{cardDate(c.at)}</span>
            <span className="cal-s">{c.platforms.map(platformName).join(" · ") || "Not placed yet"}</span>
          </span>
          <span className={`cal-tag ${c.status === "published" ? "is-live" : ""}`}>{tag}</span>
        </span>
        <span className="cal-peek-tt">{c.title}</span>
      </span>
    </>
  );
  return c.url
    ? <a className="cal-chip" href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`${c.title}, ${st.label}, open the live version`}>{inner}</a>
    : <span className="cal-chip" tabIndex={0} aria-label={`${c.title}, ${st.label}`}>{inner}</span>;
}