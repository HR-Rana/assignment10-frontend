"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Compass, Home, Search, Shapes, Tag } from "lucide-react";

const SUGGESTIONS = [
  { href: "/listings", icon: Tag, label: "Browse all listings", hint: "27+ live finds right now" },
  { href: "/categories", icon: Shapes, label: "Explore categories", hint: "Electronics, vehicles, fashion & more" },
  { href: "/become-seller", icon: Compass, label: "Become a seller", hint: "Start earning from things you don't use" },
  { href: "/contact", icon: Home, label: "Contact support", hint: "We reply within one business day" },
];

export default function NotFound() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const onSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/listings?search=${encodeURIComponent(value)}` : "/listings");
  };

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-soft opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-20 top-10 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-coral-500/15 blur-3xl" aria-hidden="true" />

      <div className="container-page relative flex flex-col items-center py-14 text-center sm:py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 180, damping: 18 }}
          className="relative select-none"
        >
          <p className="text-[6.5rem] font-extrabold leading-none tracking-tighter text-gradient sm:text-[10rem]">404</p>
          <span className="animate-float absolute -right-6 top-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-base-300 bg-base-100 text-brand-700 shadow-lg sm:-right-12 sm:h-14 sm:w-14">
            <Search className="h-5 w-5" />
          </span>
          <span className="animate-float-slow absolute -left-5 bottom-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-base-300 bg-base-100 text-coral-500 shadow-lg sm:-left-10">
            <Tag className="h-5 w-5" />
          </span>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="mt-2 max-w-xl">
          <span className="eyebrow eyebrow-coral">Page not found</span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content sm:text-[2rem] sm:leading-tight">
            এই পেজটা খুঁজে পাওয়া যায়নি — but plenty of great finds are still here.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-base-content/60 sm:text-[15px]">
            The link may be broken, the listing may have been sold or removed, or the page may have moved. Try searching
            the marketplace instead.
          </p>
        </motion.div>

        <motion.form
          onSubmit={onSearch}
          role="search"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18 }}
          className="mt-7 w-full max-w-xl"
        >
          <label className="relative block">
            <span className="sr-only">Search listings</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-base-content/40" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search for laptops, bikes, guitars…"
              className="h-14 w-full rounded-2xl border border-base-300 bg-base-100 py-3.5 pl-12 pr-32 text-[15px] text-base-content shadow-[0_10px_35px_rgba(22,48,43,0.07)] outline-none transition placeholder:text-base-content/40 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              Search <ArrowRight className="h-4 w-4" />
            </button>
          </label>
        </motion.form>

        <div className="mt-8 grid w-full max-w-3xl gap-3 sm:grid-cols-2">
          {SUGGESTIONS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-3 rounded-2xl border border-base-300/70 bg-base-100 px-4 py-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-600/30 hover:shadow-lg"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <item.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-base-content">{item.label}</span>
                <span className="block truncate text-xs text-base-content/50">{item.hint}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-base-content/30 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn-brand !px-5 !py-3">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <Link href="/listings" className="btn-outline-brand !px-5 !py-3">
            Browse listings
          </Link>
        </div>

        <p className="mt-8 font-bangla text-sm font-semibold text-brand-800/70">
          বেচে দাও, নতুন কিছু খুঁজে নাও — আপনার পরের সেরা ডিল অপেক্ষা করছে।
        </p>
      </div>
    </div>
  );
}
