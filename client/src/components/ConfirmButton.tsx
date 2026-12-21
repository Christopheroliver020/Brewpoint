import { useEffect, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  ariaLabel?: string;
  onConfirm: () => void | Promise<void>;
};

export default function ConfirmButton({ children, className = "secondary-btn", title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false, ariaLabel, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy]);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button type="button" className={className} aria-label={ariaLabel} onClick={() => setOpen(true)}>{children}</button>
    {open && <div className="brew-confirm-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setOpen(false); }}>
      <section className="brew-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="brew-confirm-title" aria-describedby="brew-confirm-message">
        <h2 id="brew-confirm-title">{title}</h2><p id="brew-confirm-message">{message}</p>
        <div className="brew-confirm-actions"><button type="button" className="secondary-btn" disabled={busy} onClick={() => setOpen(false)}>{cancelLabel}</button><button type="button" className={danger ? "brew-confirm-danger" : "primary-btn"} disabled={busy} autoFocus onClick={() => void confirm()}>{busy ? "Please wait…" : confirmLabel}</button></div>
      </section>
    </div>}
  </>;
}
