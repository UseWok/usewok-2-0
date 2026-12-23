import { range } from "@/components/results/format";

export default function ViewFoot({ d, extra }) {
  return (
    <p className="mk-foot">
      {range(d.from, d.to)} · {d.language} · {d.market}{extra ? ` · ${extra}` : ""}
    </p>
  );
}