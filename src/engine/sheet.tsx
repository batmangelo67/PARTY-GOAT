import { useEffect, useId, type ReactNode } from "react";
import { useT } from "../i18n/use-t";
import { Button } from "./ui";

interface SheetProps {
  title: ReactNode;
  onClose: () => void;
  children?: ReactNode;
  // Replaces the default "Done" button.
  actions?: ReactNode;
}

// A panel that slides up over the current screen. Tapping outside or Escape closes it.
export function Sheet({ title, onClose, children, actions }: SheetProps) {
  const t = useT();
  const titleId = useId();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div data-exit-ui="" className="fade-in fixed inset-0 z-50 flex items-end bg-ink/80 text-left text-base text-text" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        className="sheet-in pb-safe px-safe flex max-h-[88dvh] w-full flex-col rounded-t-card border-t border-line bg-panel pt-5"
      >
        <h2 id={titleId} className="text-2xl font-black tracking-tight">
          {title}
        </h2>
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        <div className="mt-5">{actions ?? <Button onClick={onClose}>{t("setup.done")}</Button>}</div>
      </div>
    </div>
  );
}

interface ConfirmSheetProps {
  title: string;
  confirmLabel: string;
  children?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

// Asks before something that can't be undone.
export function ConfirmSheet({ title, confirmLabel, children, onConfirm, onCancel }: ConfirmSheetProps) {
  const t = useT();
  return (
    <Sheet
      title={title}
      onClose={onCancel}
      actions={
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="text-muted">{children}</p>
    </Sheet>
  );
}
