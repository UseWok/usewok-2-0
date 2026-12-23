import { Link } from "@tanstack/react-router";
import { toolArt } from "@/lib/free-tools-art";

/** The free tools as illustrated tiles. */
export default function ToolTiles({ tools }) {
  return (
    <div className="ft-tiles">
      {tools.map((t) => (
        <Link key={t.id} to="/workspace/tools/$slug" params={{ slug: t.slug }} className="ft-tile" style={{ "--a": t.a }}>
          <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: toolArt(t.id) }} />
          <span><b>{t.name}</b><small>{t.d}</small></span>
        </Link>
      ))}
    </div>
  );
}