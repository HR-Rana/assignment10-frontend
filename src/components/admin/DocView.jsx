"use client";

import { FileText, ExternalLink } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";

function isImageDoc(doc) {
  if (!doc) return false;
  if (/^data:image\//i.test(doc)) return true;
  if (/^data:application\/pdf/i.test(doc)) return false;
  if (/\.pdf(\?|$)/i.test(doc)) return false;
  return /^https?:\/\//i.test(doc) || /^\/images\//i.test(doc);
}

/** Shows a seller's verification document: image thumbnail or a PDF / text chip. */
export default function DocView({ doc, className = "", size = "md" }) {
  if (!doc) {
    return <p className={`text-xs text-base-content/45 ${className}`}>No document submitted.</p>;
  }

  if (isImageDoc(doc)) {
    const box = size === "sm" ? "h-24 w-36" : "h-32 w-48";
    return (
      <a
        href={doc}
        target="_blank"
        rel="noreferrer"
        className={`group relative block ${box} shrink-0 overflow-hidden rounded-xl border border-base-300 bg-sand-100 transition hover:border-brand-600/50 ${className}`}
        title="Open document in a new tab"
      >
        <SmartImage src={doc} alt="Seller verification document" className="h-full w-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-neutral/65 py-1 text-[10px] font-bold text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
          <ExternalLink className="h-3 w-3" /> Open full size
        </span>
      </a>
    );
  }

  const isPdf = /^data:application\/pdf/i.test(doc) || /\.pdf(\?|$)/i.test(doc);
  if (isPdf || /^https?:\/\//i.test(doc) || doc.startsWith("/")) {
    return (
      <a
        href={doc}
        target="_blank"
        rel="noreferrer"
        className={`inline-flex items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-4 py-3 text-xs font-bold text-brand-800 transition hover:border-brand-600/50 hover:bg-brand-50 ${className}`}
      >
        <FileText className="h-4 w-4 shrink-0" /> {isPdf ? "Open submitted PDF" : "Open submitted document"}{" "}
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    );
  }

  // Plain-text placeholder (e.g. "Admin-verified promotion").
  return (
    <p className={`inline-flex items-center gap-2 rounded-xl border border-base-300 bg-base-200/40 px-3.5 py-2.5 text-xs font-semibold text-base-content/70 ${className}`}>
      <FileText className="h-4 w-4 shrink-0" /> {doc}
    </p>
  );
}
