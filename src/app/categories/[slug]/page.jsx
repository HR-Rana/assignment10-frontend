"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { ChevronRight, PackageSearch, Shapes, SlidersHorizontal } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import ListingGrid from "@/components/listings/ListingGrid";
import { ListingGridSkeleton } from "@/components/ui/Skeleton";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { SORT_OPTIONS } from "@/lib/constants";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { buildQuery } from "@/lib/format";

export default function CategoryDetailPage() {
  const params = useParams();
  const slug = params?.slug;
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const categoryFetch = useFetch(() => api(`/categories/${slug}`), [slug], { enabled: Boolean(slug) });
  const category = categoryFetch.data?.category;

  const query = buildQuery({ category: slug, sort: sort === "newest" ? "" : sort, page, limit: 12 });
  const listingsFetch = useFetch(
    () => api(`/listings${query}`),
    [query],
    { enabled: Boolean(slug) && !categoryFetch.error },
  );

  useEffect(() => {
    setPage(1);
  }, [sort, slug]);

  const items = listingsFetch.data?.items || [];
  const pagination = listingsFetch.data?.pagination;

  if (categoryFetch.loading && !category) {
    return (
      <div className="container-page pb-16 pt-8">
        <div className="skeleton-shimmer h-52 w-full rounded-3xl sm:h-64" role="status" aria-label="Loading category" />
        <div className="mt-8">
          <ListingGridSkeleton count={8} />
        </div>
      </div>
    );
  }

  if (categoryFetch.error || !category) {
    return (
      <div className="container-page pb-16 pt-10">
        {categoryFetch.error?.status === 404 ? (
          <EmptyState
            icon={Shapes}
            title="Category not found"
            description="This category may have been renamed or deactivated. Explore all categories to find what you're looking for."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/categories" className="btn-brand">
                  All categories
                </Link>
                <Link href="/listings" className="btn-outline-brand">
                  Browse listings
                </Link>
              </div>
            }
          />
        ) : (
          <ErrorState error={categoryFetch.error} onRetry={categoryFetch.reload} title="Category didn't load" />
        )}
      </div>
    );
  }

  const changePage = (nextPage) => {
    setPage(nextPage);
    if (typeof window !== "undefined") window.scrollTo({ top: 260, behavior: "smooth" });
  };

  return (
    <div className="container-page pb-16 pt-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-base-content/50">
        <Link href="/" className="transition hover:text-brand-800">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="transition hover:text-brand-800">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-base-content/70">{category.name}</span>
      </nav>

      {/* Category hero */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mt-5 overflow-hidden rounded-[2rem] bg-neutral text-white shadow-xl"
      >
        <SmartImage src={category.image} alt={category.name} className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral via-neutral/85 to-neutral/25" aria-hidden="true" />
        <div className="relative px-6 py-10 sm:px-10 sm:py-14 lg:px-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
            <Shapes className="h-3.5 w-3.5 text-amber-300" /> Category
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl">{category.name}</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
            {category.description || `Browse ${category.name.toLowerCase()} listings from verified sellers across Bangladesh.`}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-white backdrop-blur">
              {category.listingCount} live {category.listingCount === 1 ? "listing" : "listings"}
            </span>
            <span className="rounded-full bg-coral-500 px-3 py-1.5 text-white">Admin-approved sellers only</span>
          </div>
        </div>
      </motion.section>

      {/* Toolbar */}
      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-base-content sm:text-2xl">Listings in {category.name}</h2>
          <p className="mt-1 text-sm text-base-content/55" aria-live="polite">
            {listingsFetch.loading && !listingsFetch.data
              ? "Loading listings…"
              : `${pagination?.total ?? items.length} ${(pagination?.total ?? items.length) === 1 ? "item" : "items"} found`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/listings?category=${encodeURIComponent(category.slug)}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-3.5 text-sm font-semibold text-base-content/75 transition hover:border-brand-600 hover:text-brand-800"
          >
            <SlidersHorizontal className="h-4 w-4" /> Advanced filters
          </Link>
          <label htmlFor="category-sort" className="sr-only">
            Sort listings
          </label>
          <select
            id="category-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="field-select !h-10 !w-auto !rounded-xl !py-0 !text-sm"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6">
        {listingsFetch.loading && !listingsFetch.data ? (
          <ListingGridSkeleton count={8} />
        ) : listingsFetch.error ? (
          <ErrorState error={listingsFetch.error} onRetry={listingsFetch.reload} title="Listings didn't load" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={`No live listings in ${category.name} yet`}
            description="New items are added every week. In the meantime, explore other categories or browse everything on Bechedaw."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/categories" className="btn-brand">
                  Explore other categories
                </Link>
                <Link href="/listings" className="btn-outline-brand">
                  Browse all listings
                </Link>
              </div>
            }
          />
        ) : (
          <>
            <div className={`transition-opacity duration-200 ${listingsFetch.loading ? "pointer-events-none opacity-60" : "opacity-100"}`}>
              <ListingGrid items={items} />
            </div>
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-10 flex flex-col items-center gap-2">
                <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={changePage} />
                <p className="text-xs font-medium text-base-content/50">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
