"use client";

import Link from "next/link";
import { useId } from "react";

export function LogoMark({ className = "h-9 w-9" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`bcd-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill={`url(#bcd-${id})`} />
      <circle cx="31" cy="9" r="9" fill="#ffffff" opacity="0.12" />
      <g transform="rotate(-14 20 20)">
        <path
          d="M9.5 14.5a3 3 0 0 1 3-3h9.7a3 3 0 0 1 2.1.9l6.3 6.3a3 3 0 0 1 0 4.2l-6.6 6.6a3 3 0 0 1-4.2 0l-6.3-6.3a3 3 0 0 1-.9-2.1V14.5Z"
          fill="#ffffff"
        />
        <circle cx="16" cy="17.2" r="2.2" fill="#f97316" />
      </g>
    </svg>
  );
}

export default function Logo({
  href = "/",
  className = "",
  markClass = "h-9 w-9",
  textClass = "text-[1.3rem]",
  hideText = false,
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="Bechedaw home"
    >
      <span className="transition-transform duration-300 group-hover:-rotate-6">
        <LogoMark className={markClass} />
      </span>
      {!hideText && (
        <span
          className={`font-extrabold tracking-tight text-brand-900 ${textClass}`}
        >
          Bechedaw<span className="text-coral-500"></span>
        </span>
      )}
    </Link>
  );
}
