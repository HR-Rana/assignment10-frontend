"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

function pageWindow(page, totalPages) {
  const pages = [];
  const add = (value) => {
    if (!pages.includes(value) && value >= 1 && value <= totalPages) pages.push(value);
  };
  add(1);
  for (let index = page - 1; index <= page + 1; index += 1) add(index);
  add(totalPages);
  pages.sort((a, b) => a - b);

  const result = [];
  pages.forEach((value, index) => {
    if (index > 0 && value - pages[index - 1] > 1) result.push(`gap-${value}`);
    result.push(value);
  });
  return result;
}

export default function Pagination({ page = 1, totalPages = 1, onChange, className = "" }) {
  if (!totalPages || totalPages <= 1) return null;
  const current = Math.min(Math.max(1, page), totalPages);
  const items = pageWindow(current, totalPages);

  const go = (target) => {
    if (target < 1 || target > totalPages || target === current) return;
    onChange?.(target);
  };

  return (
    <nav className={`flex flex-wrap items-center justify-center gap-2 ${className}`} aria-label="Pagination">
      <button
        type="button"
        onClick={() => go(current - 1)}
        disabled={current <= 1}
        className="inline-flex h-10 items-center gap-1 rounded-xl border border-base-300 bg-base-100 px-3 text-sm font-semibold text-base-content/75 transition hover:border-brand-600 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Previous</span>
      </button>

      <div className="flex items-center gap-1.5">
        {items.map((item) =>
          typeof item === "string" ? (
            <span key={item} className="px-1 text-base-content/40">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => go(item)}
              aria-current={item === current ? "page" : undefined}
              className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${
                item === current
                  ? "bg-brand-700 text-white shadow-lg shadow-brand-700/25"
                  : "border border-base-300 bg-base-100 text-base-content/70 hover:border-brand-600 hover:text-brand-800"
              }`}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => go(current + 1)}
        disabled={current >= totalPages}
        className="inline-flex h-10 items-center gap-1 rounded-xl border border-base-300 bg-base-100 px-3 text-sm font-semibold text-base-content/75 transition hover:border-brand-600 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
      </button>

      <span className="w-full text-center text-xs font-medium text-base-content/50 sm:hidden">
        Page {current} of {totalPages}
      </span>
    </nav>
  );
}
