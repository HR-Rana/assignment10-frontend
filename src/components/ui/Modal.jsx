"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useLockBodyScroll } from "@/lib/hooks";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeOnBackdrop = true,
  hideClose = false,
}) {
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4" role="presentation">
      <div
        className="absolute inset-0 bg-neutral/45 backdrop-blur-sm"
        onClick={() => closeOnBackdrop && onClose?.()}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : "Dialog"}
        className={`animate-pop relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-base-300/80 bg-base-100 shadow-2xl sm:rounded-3xl ${SIZES[size] || SIZES.md}`}
      >
        {(title || !hideClose) && (
          <div className="flex items-start justify-between gap-4 border-b border-base-200 px-5 py-4 sm:px-6">
            <div>
              {title && <h2 className="text-lg font-extrabold tracking-tight text-base-content">{title}</h2>}
              {description && <p className="mt-1 text-sm leading-relaxed text-base-content/60">{description}</p>}
            </div>
            {!hideClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-base-content/50 transition hover:bg-base-200 hover:text-base-content"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-base-200 bg-base-200/30 px-5 py-4 sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}
