import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHeading({ eyebrow, title, description, action, align = "left", className = "" }) {
  const centered = align === "center";
  return (
    <div
      className={`flex flex-col gap-4 ${
        centered ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"
      } ${className}`}
    >
      <div className={centered ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl lg:text-[2.1rem] lg:leading-[1.15]">
          {title}
        </h2>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-base-content/60">{description}</p>}
      </div>
      {action && (
        <div className="shrink-0">
          {typeof action === "string" ? (
            <Link
              href={action}
              className="group inline-flex items-center gap-1.5 rounded-xl px-1 py-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
            >
              View all
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : (
            action
          )}
        </div>
      )}
    </div>
  );
}
