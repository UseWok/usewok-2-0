import { Link, useNavigate } from "@tanstack/react-router";
import { useDays } from "@/components/results/useResults";

export const RESULT_TABS = [
  { to: "/workspace/results", label: "Overview", exact: true },
  { to: "/workspace/results/google", label: "Google" },
  { to: "/workspace/results/social", label: "Social" },
  { to: "/workspace/results/calendar", label: "Calendar" },
];

export default function ResultsTabs() {
  const days = useDays();
  const navigate = useNavigate();
  return (
    <div className="rs-top">
      <nav className="rs-tabs" aria-label="Results views">
        {RESULT_TABS.map((t) => (
          <Link key={t.to} to={t.to} search={(s) => s} className="rs-tab" activeOptions={{ exact: !!t.exact, includeSearch: false }} activeProps={{ "aria-current": "page" }}>{t.label}</Link>
        ))}
        <span className="rs-tab is-soon" aria-disabled="true" title="Revenue attribution is coming soon">Revenue<em>Soon</em></span>
      </nav>
      <div className="mk-seg" role="group" aria-label="Period">
        {[7, 30, 90].map((d) => (
          <button key={d} type="button" aria-pressed={days === d} onClick={() => navigate({ to: ".", search: (s) => ({ ...s, days: d === 30 ? undefined : d }), replace: true })}>{d}d</button>
        ))}
      </div>
    </div>
  );
}