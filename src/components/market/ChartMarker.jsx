// An AI engine's logo in Home's white disc (20px, hairline ring, 12px logo), pinned on a rise or a drop.
// off: the marker sits after the hovered day and fades out.
export default function ChartMarker({ m, cx, cy, off }) {
  return (
    <g className="mk-mark" data-off={off || undefined}>
      <g>
        <title>{`${m.name}: ${m.kind === "rise" ? "most mentions on this rise" : "fewest mentions on this drop"}`}</title>
        <circle cx={cx} cy={cy - 4} r="10" className="mk-mark-bg" />
        <image href={m.logo} x={cx - 6} y={cy - 10} width="12" height="12" preserveAspectRatio="xMidYMid meet" />
        <circle cx={cx} cy={cy - 4} r="9.75" className="mk-mark-ring" />
      </g>
    </g>
  );
}