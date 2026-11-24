import React from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { ToastHost } from "@/lib/toast";
import "@/styles/ask-dialog.css";

/**
 * Designed replacements for window.confirm / window.prompt / window.alert.
 * One host is mounted at the app root; callers await a promise:
 *   if (!(await askConfirm({ title: "Delete?" }))) return;
 *   const name = await askText({ title: "Brand name", defaultValue }); // null when cancelled
 */
let push = null;
const queue = [];
const open = (request) => new Promise((resolve) => {
  const item = { ...request, resolve };
  if (push) push(item); else queue.push(item);
});

const asOptions = (input) => (typeof input === "string" ? { title: input } : input || {});
export const askConfirm = (input) => open({ type: "confirm", ...asOptions(input) });
export const askText = (input) => open({ type: "text", ...asOptions(input) });

function AskBody({ request, onDone }) {
  const [value, setValue] = React.useState(request.defaultValue ?? "");
  const text = request.type === "text";
  const invalid = text && request.required && !value.trim();
  const confirm = () => { if (!invalid) onDone(text ? value : true); };
  return <>
    <AlertDialog.Title className="uw-ask__title">{request.title}</AlertDialog.Title>
    {request.description ? <AlertDialog.Description className="uw-ask__desc">{request.description}</AlertDialog.Description> : <AlertDialog.Description className="sr-only">{request.title}</AlertDialog.Description>}
    {text ? <form className="uw-ask__form" onSubmit={(e) => { e.preventDefault(); confirm(); }}>
      {request.label ? <label className="uw-ask__label" htmlFor="uw-ask-input">{request.label}</label> : null}
      {request.multiline
        ? <textarea id="uw-ask-input" className="uw-ask__input is-area" autoFocus value={value} placeholder={request.placeholder} onChange={(e) => setValue(e.target.value)} />
        : <input id="uw-ask-input" className="uw-ask__input" autoFocus value={value} placeholder={request.placeholder} onChange={(e) => setValue(e.target.value)} />}
    </form> : null}
    <div className="uw-ask__foot">
      <AlertDialog.Cancel className="uw-ask__btn is-ghost" onClick={() => onDone(text ? null : false)}>{request.cancelLabel || "Cancel"}</AlertDialog.Cancel>
      <button type="button" className={`uw-ask__btn ${request.tone === "danger" ? "is-danger" : "is-primary"}`} disabled={invalid} onClick={confirm}>{request.confirmLabel || (text ? "Continue" : "Confirm")}</button>
    </div>
  </>;
}

export function AskDialogHost() {
  const [items, setItems] = React.useState([]);
  const [closing, setClosing] = React.useState(false);
  React.useEffect(() => {
    push = (item) => setItems((list) => [...list, item]);
    if (queue.length) setItems((list) => [...list, ...queue.splice(0)]);
    return () => { push = null; };
  }, []);
  const current = items[0];
  const done = (result) => {
    if (!current || closing) return;
    current.resolve(result);
    setClosing(true);
    // Let the 180ms exit motion finish before the next request appears.
    window.setTimeout(() => { setItems((list) => list.slice(1)); setClosing(false); }, 190);
  };
  return <AlertDialog.Root open={Boolean(current) && !closing} onOpenChange={(o) => { if (!o) done(current?.type === "text" ? null : false); }}>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="uw-ask-overlay" />
      <AlertDialog.Content className="uw-ask">{current ? <AskBody key={items.length + String(current.title)} request={current} onDone={done} /> : null}</AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>;
}

/** The one notification surface for every toast in the app (src/lib/toast.jsx). */
export function AppToaster() {
  return <ToastHost />;
}
