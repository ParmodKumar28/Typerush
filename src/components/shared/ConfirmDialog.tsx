"use client";

import { useEffect } from "react";
import { IconAlertTriangle } from "@tabler/icons-react";

interface Props {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Modal confirmation for destructive actions. Escape cancels. */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="border-border bg-surface flex w-full max-w-md flex-col gap-6 rounded-2xl border p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3 text-red-500">
          <IconAlertTriangle size={24} />
          <h3 className="text-foreground text-lg font-bold">{title}</h3>
        </div>
        <p className="text-muted text-xs leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-3">
          <button
            autoFocus
            onClick={onCancel}
            className="border-border bg-background text-foreground hover:border-accent rounded-xl border px-4 py-2 text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl bg-red-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
