import * as Popover from "@radix-ui/react-popover";
import { Info } from "lucide-react";

// Source, period and method behind a figure, in the workspace's black menu.
export default function MetricInfo({ m }) {
  const rows = [["Source", m.source], ["Period", m.period], ["Method", m.method], ["Status", m.v == null ? "Not available" : m.evidence || "Measured"]];
  return (
    <Popover.Root>
      <Popover.Trigger className="mk-ghost rs-info" aria-label={`About ${m.label}`}><Info aria-hidden="true" /></Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="ws2-menu mk-pop rs-pop" side="bottom" align="end" sideOffset={6}>
          <dl className="mk-scope-list rs-scope">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {m.v == null && m.missing && <p className="rs-pop-note">{m.missing}</p>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}