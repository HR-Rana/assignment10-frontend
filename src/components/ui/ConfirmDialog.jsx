"use client";

import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import { Spinner } from "./Skeleton";

export default function ConfirmDialog({
  open,
  title = "Are you sure?",
  description = "",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  const confirmClass =
    tone === "danger"
      ? "inline-flex items-center justify-center gap-2 rounded-xl border-0 bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-700 disabled:opacity-60"
      : tone === "brand"
        ? "btn-brand !py-2.5"
        : "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-500/25 transition hover:bg-amber-600 disabled:opacity-60";

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onCancel}
      size="sm"
      closeOnBackdrop={!loading}
      hideClose={false}
      title={
        <span className="flex items-center gap-2.5">
          {tone === "danger" && (
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <AlertTriangle className="h-5 w-5" />
            </span>
          )}
          {title}
        </span>
      }
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/75 transition hover:bg-base-200 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className={confirmClass}>
            {loading && <Spinner />}
            {confirmLabel}
          </button>
        </>
      }
    >
      {description && <p className="text-sm leading-relaxed text-base-content/70">{description}</p>}
      {children && <div className={description ? "mt-4" : ""}>{children}</div>}
    </Modal>
  );
}
