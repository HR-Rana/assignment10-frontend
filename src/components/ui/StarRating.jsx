"use client";

import { Star } from "lucide-react";

export default function StarRating({ value = 0, count, size = 14, showValue = false, className = "" }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const percent = (rating / 5) * 100;
  const starSize = `${size}px`;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <span className="relative inline-flex">
        <span className="flex gap-0.5 text-sand-200">
          {[0, 1, 2, 3, 4].map((index) => (
            <Star key={index} style={{ width: starSize, height: starSize }} className="fill-current" strokeWidth={0} />
          ))}
        </span>
        <span className="absolute inset-0 flex gap-0.5 overflow-hidden text-amber-400" style={{ width: `${percent}%` }}>
          {[0, 1, 2, 3, 4].map((index) => (
            <Star key={index} style={{ width: starSize, height: starSize, minWidth: starSize }} className="fill-current" strokeWidth={0} />
          ))}
        </span>
      </span>
      {showValue && <span className="text-xs font-bold text-base-content/80">{rating > 0 ? rating.toFixed(1) : "New"}</span>}
      {count !== undefined && count !== null && (
        <span className="text-xs text-base-content/55">
          ({count} {count === 1 ? "review" : "reviews"})
        </span>
      )}
    </span>
  );
}
