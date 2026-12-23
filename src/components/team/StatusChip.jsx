import { toneOf } from "@/components/team/team-format";

// A status with its dot: violet and pulsing while the agent is at work, green when allowed or done, grey otherwise.
export default function StatusChip({ status }) {
  return <span className="tm-chip" data-t={toneOf(status)}><i aria-hidden="true" />{status}</span>;
}