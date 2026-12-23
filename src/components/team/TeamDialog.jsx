import * as Dialog from "@radix-ui/react-dialog";
import { useWs2 } from "@/components/ws2/Ws2Provider";

const Close = () => (
  <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M13.25 4.75l-8.5 8.5M4.75 4.75l8.5 8.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" /></svg>
);

// The Team windows, built as the original workspace's integration connect window: a 28px card, the title with its
// icon, the description, the sections, then the pill buttons, and the brand glow under them while a save runs.
export default function TeamDialog({ open, onClose, icon, title, sub, footer, pending, wide = true, children }) {
  const { dark } = useWs2();
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <div className={dark ? "tm-d3 dark" : "tm-d3"}>
          <Dialog.Overlay className="tm-d3__bd" />
          <Dialog.Content className="tm-d3__dl" data-wide={wide || undefined} {...(sub ? {} : { "aria-describedby": undefined })}>
            <div data-slot="dialog-card" data-sectioned="" data-status={pending ? "pending" : undefined}>
              <div data-slot="dialog-surface">
                <div data-slot="dialog-header">
                  <Dialog.Title data-slot="dialog-title"><span>{icon}{title}</span></Dialog.Title>
                  {sub && <Dialog.Description data-slot="dialog-description">{sub}</Dialog.Description>}
                </div>
                {children}
              </div>
              {footer && <div data-slot="dialog-frame"><div data-slot="dialog-aura" aria-hidden="true"><i /><i /><i /><i /></div><div data-slot="dialog-footer">{footer}</div></div>}
              <Dialog.Close data-slot="dialog-close-button" aria-label="Close"><Close /></Dialog.Close>
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}