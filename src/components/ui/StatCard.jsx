"use client";

import { Skeleton } from "./Skeleton";

const TONES = {
  brand: "bg-brand-50 text-brand-700",
  coral: "bg-coral-50 text-coral-600",
  sky: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
  amber: "bg-amber-50 text-amber-700",
  emerald: "bg-emerald-50 text-emerald-700",
  rose: "bg-rose-50 text-rose-700",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "brand", loading = false, className = "" }) {
  if (loading) {
    return (
      <div className={`soft-card p-5 ${className}`}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
        <Skeleton className="mt-4 h-8 w-28" />
        <Skeleton className="mt-3 h-3 w-36" />
      </div>
    );
  }

  return (
    <div className={`soft-card group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(22,48,43,0.09)] ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-base-content/60">{label}</p>
        {Icon && (
          <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONES[tone] || TONES.brand}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-base-content sm:text-[1.7rem]">{value}</p>
      {hint && <p className="mt-1.5 text-xs font-medium leading-relaxed text-base-content/50">{hint}</p>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions, className = "" }) {
  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div>
        {eyebrow && <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-700">{eyebrow}</p>}
        <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-base-content/60">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
