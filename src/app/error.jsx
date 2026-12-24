"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    // Surface the error for debugging while the UI stays friendly for visitors.
    console.error("Page error:", error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-[2rem] border border-rose-200 bg-base-100 p-8 text-center shadow-[0_20px_60px_rgba(22,48,43,0.08)]" role="alert">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content">Something went wrong</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-base-content/60">
          An unexpected error interrupted this page. It&apos;s probably temporary — try again, or head back to the home
          page while we look into it.
        </p>
        {error?.digest && (
          <p className="mt-2 font-mono text-[11px] text-base-content/40">Reference: {error.digest}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-800"
          >
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
          <Link href="/" className="btn-outline-brand !px-5 !py-3">
            <Home className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
