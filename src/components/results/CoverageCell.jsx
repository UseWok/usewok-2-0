import * as Popover from "@radix-ui/react-popover";
import { when } from "@/components/results/format";

export const LEVELS = { insufficient: "Insufficient data", weak: "Weak presence", regular: "Regular presence", strong: "Strong presence" };

// One topic × engine × period: its level, and the measured questions with their answers.
export default function CoverageCell({ c, topic, engine, period }) {
  return (
    <Popover.Root>
      <Popover.Trigger className="rs-cell" data-level={c.level} aria-label={`${topic} on ${engine}: ${LEVELS[c.level]}`}>
        {c.n ? `${c.rate ?? 0}%` : "–"}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="ws2-menu rs-cell-pop" side="bottom" align="center" sideOffset={6} collisionPadding={8}>
          <p className="rs-cell-hd"><b>{topic}</b> · {engine} · {period}</p>
          <p className="rs-cell-lv" data-level={c.level}>{LEVELS[c.level]}{c.n ? ` · ${c.rate ?? 0}% of ${c.n} answers name the brand` : ""}</p>
          {c.samples.length ? (
            <ul className="rs-qs">
              {c.samples.map((s, k) => (
                <li key={k}>
                  <p className="rs-q"><span data-on={s.named || undefined}>{s.named ? "Named" : "Absent"}</span>{s.prompt}</p>
                  {s.quote && <p className="rs-a">“{s.quote}” <small>{when(s.at)}</small></p>}
                </li>
              ))}
            </ul>
          ) : <p className="rs-cell-none">No question of this topic was asked to this engine on this period.</p>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}