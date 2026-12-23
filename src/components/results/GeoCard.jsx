import { useMemo, useRef, useState } from "react";
import FlatMap, { useFlatMap } from "@/components/results/FlatMap";
import GeoTip from "@/components/results/GeoTip";
import DfCard from "@/components/results/DfCard";

const region = (a2, fallback) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(a2.toUpperCase()) || fallback; } catch { return fallback; } };

// DataFast's location card: Map | Country (open by default) | Region | City, the measure switch on the right.
export default function GeoCard({ geo, places }) {
  const [on, setOn] = useState(null);
  const box = useRef(null);
  const map = useFlatMap();
  const names = useMemo(() => new Map(Object.entries(map || {}).filter(([k]) => k !== "_").map(([a3, c]) => [a3, { a3, a2: c[1], name: region(c[1], c[2]) }])), [map]);
  const countries = useMemo(() => geo.countries.map((r) => {
    const c = names.get(r.k);
    return { key: r.k, label: c?.name || r.k.toUpperCase(), icon: c?.a2 ? `https://flagcdn.com/w40/${c.a2}.png` : undefined, clicks: r.clicks, impressions: r.impressions };
  }), [geo, names]);
  const empty = geo.note || "No country data on this period yet.";

  const renderMap = ({ metric, rows }) => {
    const values = new Map(rows.map((r) => [r.key, r[metric]])), total = rows.reduce((s, r) => s + r[metric], 0);
    return (
      <div className="rs-map" ref={box}>
        {map ? <FlatMap map={map} values={values} max={rows[0]?.[metric] || 1} on={on?.a3} onHover={setOn} /> : <i className="rs-map-ph" />}
        <GeoTip anchor={box} on={on} c={on && names.get(on.a3)} row={on && geo.countries.find((r) => r.k === on.a3)} total={total} metric={metric} />
        {!rows.length && <p className="rs-map-note">{empty}</p>}
      </div>
    );
  };

  return (
    <DfCard label="Locations" initial={1} tabs={[
      { key: "map", label: "Map", rows: countries, render: renderMap },
      { key: "country", label: "Country", rows: countries, empty },
      places.region,
      places.city,
    ]} />
  );
}