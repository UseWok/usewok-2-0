import { useEffect, useState } from "react";

let cache;
// DataFast's world map: its own 800x600 country shapes (Mercator), one entry per country: [shape, ISO-2, name].
const loadMap = () => (cache ||= fetch("/tt-map.json").then((r) => r.json()));
export function useFlatMap() {
  const [map, setMap] = useState(null);
  useEffect(() => { loadMap().then(setMap); }, []);
  return map;
}

// The deeper the colour, the more the country brings: 15% of the curve colour for the smallest, full for the top one.
const fill = (v, max) => (v > 0 ? `#a594ff${Math.round(255 * (0.15 + (0.85 * v) / max)).toString(16).padStart(2, "0")}` : "transparent");

export default function FlatMap({ map, values, max, on, onHover }) {
  const at = (e, a3) => {
    const r = e.currentTarget.ownerSVGElement.parentNode.getBoundingClientRect();
    onHover({ a3, x: e.clientX - r.left, y: e.clientY - r.top });
  };
  return (
    <svg className="rs-map-svg" viewBox="0 0 800 600" role="img" aria-label="Countries on a world map" onPointerLeave={() => onHover(null)}>
      {map._.map((d, i) => <path key={i} d={d} fill="transparent" />)}
      {Object.entries(map).map(([a3, c]) => a3 === "_" ? null : (
        <path key={a3} d={c[0]} fill={fill(values.get(a3), max)} data-on={on === a3 || undefined} onPointerMove={(e) => at(e, a3)} onPointerDown={(e) => at(e, a3)} />
      ))}
    </svg>
  );
}