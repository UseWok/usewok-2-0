import { Image } from "@/components/ui/image";
import PlatformMark from "@/components/results/PlatformMark";
import { STATUS, cardDate, platformName } from "@/components/results/content-platforms";

// One article or post: its image, large and alone, then the title, the date and platforms, and the status.
// Opens the live version when there is one.
export default function ContentTile({ c, brand }) {
  const inner = (
    <>
      <div className="wr-vis" data-empty={!c.image || undefined}>
        {c.image ? <Image className="wr-img" src={c.image} alt="" loading="lazy" /> : <PlatformMark platform={c.platforms[0]} brand={brand} />}
      </div>
      <div className="wr-body">
        <div className="wr-col">
          <div className="wr-t" title={c.title}>{c.title}</div>
          <div className="wr-s">{cardDate(c.at)} · {c.platforms.map(platformName).join(" · ") || "Not placed yet"}</div>
        </div>
        <div className={`wr-tag ${c.status === "published" ? "is-live" : ""}`}>{STATUS[c.status] || c.status}</div>
      </div>
    </>
  );
  return c.url
    ? <a className="wr-card" href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`${c.title}, open the live version`}>{inner}</a>
    : <div className="wr-card">{inner}</div>;
}