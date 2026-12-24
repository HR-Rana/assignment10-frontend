"use client";

import { useState } from "react";
import { initials } from "@/lib/format";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

const PALETTES = [
  "from-brand-600 to-brand-500",
  "from-coral-500 to-amber-400",
  "from-sky-600 to-cyan-400",
  "from-violet-600 to-fuchsia-400",
  "from-emerald-600 to-teal-400",
  "from-rose-600 to-orange-400",
];

function paletteFor(name = "") {
  const code = String(name).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return PALETTES[code % PALETTES.length];
}

export default function Avatar({ src, name = "", size = "md", className = "", ring = false }) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${paletteFor(name)} font-bold text-white ${
        SIZES[size] || SIZES.md
      } ${ring ? "ring-2 ring-white shadow-md" : ""} ${className}`}
      title={name}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name || "User avatar"}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
}
