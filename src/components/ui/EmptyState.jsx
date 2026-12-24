"use client";

import Link from "next/link";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

export default function EmptyState({ icon: Icon = Inbox, title = "Nothing here yet", description = "", action = null, className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100/70 px-6 py-14 text-center ${className}`}>
      <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="text-lg font-extrabold text-base-content">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-base-content/60">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "We couldn't load this", className = "" }) {
  const message = error?.message || "Something went wrong while talking to the server.";
  return (
    <div className={`flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/60 px-6 py-12 text-center ${className}`} role="alert">
      <span className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="text-base font-extrabold text-rose-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-rose-800/80">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline-brand mt-5 !border-rose-300 !text-rose-800 hover:!bg-rose-100">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyLink({ href, children, variant = "brand" }) {
  return (
    <Link href={href} className={variant === "coral" ? "btn-coral" : "btn-brand"}>
      {children}
    </Link>
  );
}
