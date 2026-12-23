import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { Favicon } from "@/components/market/parts";
import { ws2Api } from "@/lib/ws2-api";

const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const clean = (v) => v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");

// The analysed domain, with the competitor list the client can correct, in the workspace's black menu.
export default function DomainMenu({ ws, data, onPick }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (list) => {
    setSaving(true); setError("");
    try {
      await ws2Api("/api/workspaces", { method: "PATCH", body: { id: ws, tracked_competitors: list } });
      await qc.invalidateQueries({ queryKey: ["mk"] });
    } catch (e) { setError(e.message); }
    setSaving(false);
  };
  const add = (e) => {
    e.preventDefault();
    const d = clean(draft);
    if (!DOMAIN.test(d)) return setError("Enter a domain, like competitor.com.");
    if (d === data.brand || data.list.includes(d)) return setError("Already in the list.");
    setDraft("");
    save([...data.list, d]);
  };
  const pick = (d) => { onPick(d); setOpen(false); };
  const Item = ({ d, mine }) => (
    <div className="ws2-menu-item mk-item" role="menuitemradio" aria-checked={data.focus === d} tabIndex={0}
      onClick={() => pick(d)} onKeyDown={(e) => e.key === "Enter" && pick(d)}>
      <Favicon domain={d} />
      <span>{d}</span>
      {mine && <em className="mk-you">You</em>}
      {data.focus === d && <Check className="mk-check" aria-hidden="true" />}
      {!mine && (
        <button type="button" className="mk-x" aria-label={`Remove ${d}`} disabled={saving}
          onClick={(e) => { e.stopPropagation(); save(data.list.filter((x) => x !== d)); if (data.focus === d) onPick(undefined); }}>
          <X aria-hidden="true" />
        </button>
      )}
    </div>
  );

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="mk-domain" aria-label="Domain to analyse">
        <Favicon domain={data.focus} /><span>{data.focus}</span><ChevronDown aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="ws2-menu mk-menu" side="bottom" align="start" sideOffset={6} role="menu">
          <Item d={data.brand} mine />
          <div className="ws2-menu-sep" />
          <p className="mk-menu-label">{data.auto ? "Competitors suggested by UseWok" : "Competitors"}</p>
          {data.list.map((d) => <Item key={d} d={d} />)}
          <form className="mk-add" onSubmit={add}>
            <Plus aria-hidden="true" />
            <input value={draft} onChange={(e) => { setDraft(e.target.value); setError(""); }} placeholder="Add a competitor" aria-label="Add a competitor" maxLength={120} disabled={saving} />
          </form>
          {error && <p className="mk-menu-err" role="alert">{error}</p>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}