"use client";

import { useId } from "react";

/** Card section used across every dashboard page. */
export function Panel({ title, description, action, icon: Icon, tone = "bg-brand-50 text-brand-700", children, className = "", bodyClassName = "" }) {
  return (
    <section className={`rounded-3xl border border-base-300/70 bg-base-100 shadow-[0_8px_30px_rgba(22,48,43,0.05)] ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-base-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2.5 text-base font-extrabold tracking-tight text-base-content">
              {Icon && (
                <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              {title}
            </h2>
            {description && <p className="mt-1.5 text-xs leading-relaxed text-base-content/55 sm:text-sm">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={`px-5 py-5 sm:px-6 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

/** Debounced-search-friendly text input with a leading icon. */
export function SearchInput({ value, onChange, placeholder = "Search…", className = "", label = "Search" }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id={id}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl border border-base-300 bg-base-100 pl-10 pr-3 text-sm text-base-content outline-none transition placeholder:text-base-content/40 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
        />
      </div>
    </div>
  );
}

/** Compact select with a small uppercase label. */
export function FilterSelect({ label, value, onChange, options, className = "" }) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm font-semibold text-base-content/80 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Pill-style tab bar used for status filters. */
export function PillTabs({ value, onChange, options, className = "" }) {
  return (
    <div className={`no-scrollbar flex gap-1.5 overflow-x-auto pb-1 ${className}`} role="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value || "all"}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              active
                ? "border-brand-700 bg-brand-700 text-white shadow-sm"
                : "border-base-300 bg-base-100 text-base-content/65 hover:border-brand-600/40 hover:text-brand-800"
            }`}
          >
            {option.label}
            {option.count !== undefined && option.count !== null && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${active ? "bg-white/20 text-white" : "bg-base-200 text-base-content/60"}`}>
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Small label/value block. */
export function InfoRow({ label, children, icon: Icon, className = "" }) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl border border-base-200 bg-base-200/25 px-4 py-3 ${className}`}>
      {Icon && (
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-base-100 text-brand-700">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">{label}</p>
        <div className="mt-0.5 break-words text-sm font-semibold text-base-content/85">{children}</div>
      </div>
    </div>
  );
}

const TONES = {
  brand: "bg-brand-600",
  coral: "bg-coral-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  rose: "bg-rose-500",
  slate: "bg-slate-400",
};

/** Thin progress meter used in status breakdown lists. */
export function BarMeter({ label, value = 0, max = 1, tone = "brand", hint }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-bold text-base-content/70">{label}</span>
        <span className="font-extrabold text-base-content">{hint ?? value}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-base-200">
        <div className={`h-full rounded-full transition-all duration-500 ${TONES[tone] || TONES.brand}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export { TONES as METER_TONES };
