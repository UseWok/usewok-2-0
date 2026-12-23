import { useState } from "react";
import { Check, X } from "lucide-react";

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

// One question of a memory, as a field of the integration window: choices to tap, short items to add (each checked)
// or a number. No open text.
export default function KnowledgeField({ f, value, onChange }) {
  const sel = list(value);
  const [draft, setDraft] = useState(""), [err, setErr] = useState("");
  const toggle = (o) => {
    if (f.type === "one") return onChange(sel[0] === o ? undefined : o);
    if (sel.includes(o)) return onChange(sel.filter((x) => x !== o));
    if (sel.length < f.max) onChange([...sel, o]);
  };
  const add = () => {
    const v = draft.trim().replace(/,+$/, "");
    if (!v) return;
    if (v.length > f.len) return setErr(`${f.len} characters at most`);
    if (f.pattern && !f.pattern.re.test(v)) return setErr(f.pattern.hint);
    if (sel.some((x) => x.toLowerCase() === v.toLowerCase())) return setErr("Already added");
    if (sel.length >= f.max) return setErr(`${f.max} at most`);
    onChange([...sel, f.pattern ? v.toLowerCase() : v]); setDraft(""); setErr("");
  };
  const id = `kf-${f.id}`;
  return (
    <fieldset data-slot="field">
      <legend data-slot="field-label">{f.label}{f.type !== "number" && f.type !== "one" && <small>{sel.length}/{f.max}</small>}</legend>
      {(f.type === "one" || f.type === "many") && (
        <div className="tm-d3-chips" role={f.type === "one" ? "radiogroup" : "group"} aria-label={f.label}>
          {f.options.map((o) => {
            const on = sel.includes(o), full = f.type === "many" && !on && sel.length >= f.max;
            return (
              <button key={o} type="button" className="tm-d3-chip" role={f.type === "one" ? "radio" : "checkbox"} aria-checked={on} aria-disabled={full || undefined}
                onClick={() => !full && toggle(o)}>
                {on && <Check aria-hidden="true" />}{o}
              </button>
            );
          })}
        </div>
      )}
      {f.type === "tags" && (
        <>
          {sel.length > 0 && (
            <div className="tm-d3-chips">
              {sel.map((t) => (
                <span key={t} className="tm-d3-chip" aria-checked="true">{t}
                  <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(sel.filter((x) => x !== t))}><X size={12} /></button>
                </span>
              ))}
            </div>
          )}
          {sel.length < f.max && (
            <div className="tm-d3-add">
              <input id={id} data-slot="input" value={draft} maxLength={f.len + 5} placeholder={f.placeholder} aria-label={f.label} aria-invalid={!!err || undefined}
                onChange={(e) => { setDraft(e.target.value); setErr(""); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } }} />
              <button type="button" className="tm-d3__btn" data-variant="secondary" disabled={!draft.trim()} onClick={add}>Add</button>
            </div>
          )}
        </>
      )}
      {f.type === "number" && (
        <input id={id} data-slot="input" className="tm-d3-num" type="number" inputMode="numeric" min={f.min} max={f.max} placeholder={f.placeholder} value={sel[0] ?? ""}
          aria-label={f.label} onChange={(e) => {
            const n = e.target.value === "" ? undefined : Math.min(f.max, Math.max(f.min, Math.round(Number(e.target.value))));
            onChange(Number.isFinite(n) ? String(n) : undefined);
          }} />
      )}
      {err && <p data-slot="text" role="alert">{err}</p>}
    </fieldset>
  );
}