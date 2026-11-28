import React from 'react';
import '@/styles/toast.css';

/** The app's one notification: same node for every message, 350 ms in, 4 s on screen, the same curve reversed out. API mirrors the old sonner calls. */
let items = [], seq = 0;
const subs = new Set();
const emit = () => subs.forEach((f) => f(items));
const close = (id) => {
  const t = items.find((x) => x.id === id); if (!t || t.state === 'closed') return;
  items = items.map((x) => (x.id === id ? { ...x, state: 'closed' } : x)); emit();
  setTimeout(() => { items = items.filter((x) => x.id !== id); emit(); }, 350);
};
function push(tone, message, opts = {}) {
  const id = opts.id ?? ++seq;
  items = [{ id, tone, message: String(message ?? ''), description: opts.description, action: opts.action, state: 'open' }, ...items.filter((x) => x.id !== id)].slice(0, 4);
  emit();
  setTimeout(() => close(id), opts.duration ?? 4000);
  return id;
}
export const toast = Object.assign((m, o) => push('ok', m, o), {
  success: (m, o) => push('ok', m, o),
  message: (m, o) => push('ok', m, o),
  info: (m, o) => push('ok', m, o),
  warning: (m, o) => push('error', m, o),
  error: (m, o) => push('error', m, o),
  dismiss: (id) => (id == null ? items.forEach((x) => close(x.id)) : close(id)),
});

export function ToastHost() {
  const [list, setList] = React.useState(items);
  React.useEffect(() => { subs.add(setList); return () => { subs.delete(setList); }; }, []);
  if (!list.length) return null;
  return <div className="toast-host">
    {list.map((t, i) => <div key={t.id} className="toast-stack" style={{ transform: `translateY(${i * 52}px)` }}>
      <div className="toast" role="status" aria-live="polite" data-state={t.state}>
        {t.tone === 'ok' ? <span className="toast-icon" aria-hidden="true"><span className="toast-spin" /><span className="toast-badge" /></span> : null}
        <span className="mx-2.5 my-1 flex min-w-0 flex-1 flex-col text-sm whitespace-pre-line wrap-anywhere"><span className="font-medium">{t.message}</span>{t.description ? <span className="text-muted-foreground">{String(t.description)}</span> : null}</span>
        {t.action?.label ? <button type="button" data-slot="button" data-variant="default" data-size="sm" onClick={(e) => { t.action.onClick?.(e); close(t.id); }} className={t.action.className || "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out outline-none select-none focus-visible:border-ring bg-primary text-primary-foreground hover:bg-primary/80 h-7 gap-1 rounded-[min(var(--radius),12px)] px-2.5 text-[0.8rem]"}>{t.action.label}</button> : null}
      </div>
    </div>)}
  </div>;
}
