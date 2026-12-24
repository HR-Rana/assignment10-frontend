"use client";

import { CONDITION_LABELS, STATUS_TONES } from "@/lib/constants";
import { titleCase } from "@/lib/format";

export function StatusBadge({ status, label, tone, className = "", dot = true }) {
  const key = String(status || "neutral").toLowerCase();
  const toneClass = tone || STATUS_TONES[key] || STATUS_TONES.neutral;
  const text = label || titleCase(key);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none ${toneClass} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
      {text}
    </span>
  );
}

const CONDITION_TONES = {
  new: "bg-emerald-50 text-emerald-800 border-emerald-200",
  "like-new": "bg-teal-50 text-teal-800 border-teal-200",
  used: "bg-amber-50 text-amber-800 border-amber-200",
  refurbished: "bg-sky-50 text-sky-800 border-sky-200",
};

export function ConditionBadge({ condition, className = "" }) {
  const tone = CONDITION_TONES[condition] || STATUS_TONES.neutral;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none backdrop-blur ${tone} ${className}`}
    >
      {CONDITION_LABELS[condition] || titleCase(condition || "Used")}
    </span>
  );
}

export function RoleBadge({ role, sellerStatus, className = "" }) {
  if (role === "admin") {
    return (
      <span className={`inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-bold leading-none text-violet-800 ${className}`}>
        Admin
      </span>
    );
  }
  if (role === "seller") {
    const pending = sellerStatus !== "approved";
    return (
      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none ${
          pending ? "border-amber-200 bg-amber-50 text-amber-800" : "border-brand-200 bg-brand-50 text-brand-800"
        } ${className}`}
      >
        {pending ? "Seller (pending)" : "Seller"}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center rounded-full border border-sand-200 bg-sand-100 px-2.5 py-1 text-[11px] font-bold leading-none text-base-content/70 ${className}`}>
      Buyer
    </span>
  );
}

export default StatusBadge;
