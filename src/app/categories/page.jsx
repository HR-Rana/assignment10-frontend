"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Shapes } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

function CategoryCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-base-300/70 bg-base-100" aria-hidden="true">
      <div className="skeleton-shimmer aspect-[16/10] w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton-shimmer h-5 w-2/3 rounded-lg" />
        <div className="skeleton-shimmer h-3.5 w-full rounded-lg" />
        <div className="skeleton-shimmer h-3.5 w-4/5 rounded-lg" />
        <div className="skeleton-shimmer h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const { data, loading, error, reload } = useFetch(() => api("/categories"), []);
  const categories = data?.categories || [];
  const totalLive = categories.reduce((sum, category) => sum + (category.listingCount || 0), 0);

  return (
    <div className="relative overflow-hidden pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50/80 to-transparent" aria-hidden="true" />
      <div className="container-page relative pt-10 sm:pt-14">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-3xl">
          <span className="eyebrow">
            <Shapes className="h-3.5 w-3.5" /> Categories
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-base-content sm:text-[2.5rem] sm:leading-[1.1]">
            Every corner of the marketplace, <span className="text-gradient">neatly organised</span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-base-content/65">
            {loading
              ? "Loading categories…"
              : `${categories.length} categories · ${totalLive} live listings from verified sellers across Bangladesh. Pick a category to start browsing.`}
          </p>
        </motion.div>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading categories">
              {Array.from({ length: 6 }).map((_, index) => (
                <CategoryCardSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <ErrorState error={error} onRetry={reload} title="Categories didn't load" />
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Shapes}
              title="No categories yet"
              description="An admin can create categories from the admin dashboard. Check back soon for fresh finds."
              action={
                <Link href="/listings" className="btn-brand">
                  Browse all listings
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <Reveal key={category.id} delay={Math.min(index, 5) * 0.05} className="h-full">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-base-300/70 bg-base-100 shadow-[0_6px_24px_rgba(22,48,43,0.045)] transition duration-300 hover:-translate-y-1 hover:border-brand-600/25 hover:shadow-[0_18px_44px_rgba(22,48,43,0.11)]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-sand-100">
                      <SmartImage
                        src={category.image}
                        alt={category.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral/70 via-neutral/10 to-transparent" aria-hidden="true" />
                      <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">
                        {category.listingCount} {category.listingCount === 1 ? "live listing" : "live listings"}
                      </span>
                      <h2 className="absolute bottom-3.5 left-4 right-16 text-xl font-extrabold leading-tight text-white">
                        {category.name}
                      </h2>
                      <span className="absolute bottom-3.5 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur transition group-hover:border-coral-500 group-hover:bg-coral-500">
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-sm leading-relaxed text-base-content/60 line-clamp-2">
                        {category.description || `Pre-loved and new ${category.name.toLowerCase()} from trusted local sellers.`}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-extrabold text-brand-700 transition group-hover:text-brand-900">
                        Browse {category.name}
                        <span className="transition-transform group-hover:translate-x-0.5">→</span>
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-dashed border-brand-700/25 bg-brand-50/60 px-6 py-7 sm:flex-row sm:text-left">
          <div>
            <h2 className="text-lg font-extrabold text-brand-900">Can&apos;t find the right category?</h2>
            <p className="mt-1 text-sm text-brand-900/65">
              Search across every listing — or ask Bechedaw Assistant to find something specific for your budget.
            </p>
          </div>
          <Link href="/listings" className="btn-brand shrink-0">
            Search all listings
          </Link>
        </div>
      </div>
    </div>
  );
}
