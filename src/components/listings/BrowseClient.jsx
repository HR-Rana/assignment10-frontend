"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { MapPin, PackageSearch, RotateCcw, Search, SlidersHorizontal, Tag, X } from "lucide-react";
import ListingGrid from "./ListingGrid";
import { ListingGridSkeleton } from "@/components/ui/Skeleton";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { api } from "@/lib/api";
import { useFetch, useDebounced } from "@/lib/hooks";
import { CONDITIONS, SORT_OPTIONS } from "@/lib/constants";
import { buildQuery } from "@/lib/format";

const PAGE_SIZE = 12;

const DEFAULTS = {
  search: "",
  category: "",
  condition: "",
  location: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
  page: "1",
  featured: "",
};

function parsePrice(value) {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return "";
  return String(Math.round(number));
}

export default function BrowseClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params = useMemo(() => {
    const sp = new URLSearchParams(searchParams.toString());
    const pick = (key) => (sp.get(key) ?? DEFAULTS[key] ?? "").toString();
    const rawSort = pick("sort");
    const parsedPage = Number.parseInt(pick("page"), 10);
    return {
      search: pick("search").trim(),
      category: pick("category").trim(),
      condition: CONDITIONS.some((item) => item.value === pick("condition")) ? pick("condition") : "",
      location: pick("location").trim(),
      minPrice: parsePrice(pick("minPrice")),
      maxPrice: parsePrice(pick("maxPrice")),
      sort: SORT_OPTIONS.some((option) => option.value === rawSort) ? rawSort : "newest",
      page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
      featured: pick("featured") === "true",
    };
  }, [searchParams]);

  const updateParams = useCallback(
    (patch, { resetPage = true, scroll = false } = {}) => {
      const sp = new URLSearchParams(searchParams.toString());
      Object.entries(patch).forEach(([key, value]) => {
        const stringValue = value === undefined || value === null ? "" : String(value);
        if (stringValue === "" || stringValue === DEFAULTS[key] || (key === "page" && stringValue === "1")) {
          sp.delete(key);
        } else {
          sp.set(key, stringValue);
        }
      });
      if (resetPage && !("page" in patch)) sp.delete("page");
      const query = sp.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll });
    },
    [pathname, router, searchParams],
  );

  /* ----------------------------- Data loading ----------------------------- */

  const apiQuery = useMemo(
    () =>
      buildQuery({
        search: params.search,
        category: params.category,
        condition: params.condition,
        location: params.location,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        sort: params.sort === "newest" ? "" : params.sort,
        featured: params.featured ? "true" : "",
        page: params.page,
        limit: PAGE_SIZE,
      }),
    [params],
  );

  const { data, loading, error, reload } = useFetch(() => api(`/listings${apiQuery}`), [apiQuery]);
  const metaFetch = useFetch(() => api("/listings/meta"), []);
  const items = data?.items || [];
  const pagination = data?.pagination;
  const meta = metaFetch.data || { categories: [], locations: [], priceRange: { min: 0, max: 0 } };

  /* ------------------------------ Search box ------------------------------ */

  const [searchInput, setSearchInput] = useState(params.search);
  const debouncedSearch = useDebounced(searchInput, 450);
  const inputFocused = useRef(false);

  useEffect(() => {
    // Keep the box in sync with back/forward navigation, but never fight the user while typing.
    if (!inputFocused.current) setSearchInput(params.search);
  }, [params.search]);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === params.search) return;
    updateParams({ search: trimmed });
  }, [debouncedSearch, params.search, updateParams]);

  /* ---------------------------- Price range form --------------------------- */

  const [priceDraft, setPriceDraft] = useState({ minPrice: params.minPrice, maxPrice: params.maxPrice });
  useEffect(() => {
    setPriceDraft({ minPrice: params.minPrice, maxPrice: params.maxPrice });
  }, [params.minPrice, params.maxPrice]);

  const applyPrice = (event) => {
    event?.preventDefault();
    const min = parsePrice(priceDraft.minPrice);
    const max = parsePrice(priceDraft.maxPrice);
    if (min !== "" && max !== "" && Number(min) > Number(max)) {
      toast.error("Minimum price cannot be greater than maximum price.");
      return;
    }
    updateParams({ minPrice: min, maxPrice: max });
  };

  /* ------------------------------- Handy bits ------------------------------ */

  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsRef = useRef(null);

  const categoryName = useMemo(() => {
    if (!params.category) return "";
    return meta.categories.find((category) => category.slug === params.category || category.id === params.category)?.name;
  }, [params.category, meta.categories]);

  const activeFilters = useMemo(() => {
    const list = [];
    if (params.search) list.push({ key: "search", label: `“${params.search}”`, clear: { search: "" } });
    if (params.category) list.push({ key: "category", label: categoryName || "Category", clear: { category: "" } });
    if (params.condition) {
      const condition = CONDITIONS.find((item) => item.value === params.condition);
      list.push({ key: "condition", label: condition?.label || params.condition, clear: { condition: "" } });
    }
    if (params.location) list.push({ key: "location", label: params.location, clear: { location: "" } });
    if (params.minPrice !== "" || params.maxPrice !== "") {
      const min = params.minPrice !== "" ? `৳${Number(params.minPrice).toLocaleString("en-IN")}` : "৳0";
      const max = params.maxPrice !== "" ? `৳${Number(params.maxPrice).toLocaleString("en-IN")}` : "Any";
      list.push({ key: "price", label: `${min} – ${max}`, clear: { minPrice: "", maxPrice: "" } });
    }
    if (params.featured) list.push({ key: "featured", label: "Featured only", clear: { featured: "" } });
    return list;
  }, [params, categoryName]);

  const hasActiveFilters = activeFilters.length > 0;

  const clearAll = () => {
    setSearchInput("");
    setPriceDraft({ minPrice: "", maxPrice: "" });
    router.replace(pathname, { scroll: false });
  };

  const changePage = (page) => {
    updateParams({ page }, { resetPage: false });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <label htmlFor="filter-category" className="field-label">
          Category
        </label>
        <select
          id="filter-category"
          className="field-select"
          value={params.category}
          onChange={(event) => updateParams({ category: event.target.value })}
        >
          <option value="">All categories</option>
          {meta.categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-condition" className="field-label">
          Condition
        </label>
        <select
          id="filter-condition"
          className="field-select"
          value={params.condition}
          onChange={(event) => updateParams({ condition: event.target.value })}
        >
          <option value="">Any condition</option>
          {CONDITIONS.map((condition) => (
            <option key={condition.value} value={condition.value}>
              {condition.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-location" className="field-label">
          Location
        </label>
        <select
          id="filter-location"
          className="field-select"
          value={meta.locations.includes(params.location) ? params.location : ""}
          onChange={(event) => updateParams({ location: event.target.value })}
        >
          <option value="">Anywhere in Bangladesh</option>
          {meta.locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>
        {params.location && !meta.locations.includes(params.location) && (
          <p className="mt-1.5 text-xs font-medium text-amber-700">
            Filtering by “{params.location}” (not in the current list).
          </p>
        )}
      </div>

      <form onSubmit={applyPrice}>
        <span className="field-label">Price range (৳)</span>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="filter-min-price">
            Minimum price
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder={meta.priceRange.max ? String(Math.floor(meta.priceRange.min)) : "Min"}
            className="field-input !px-3"
            value={priceDraft.minPrice}
            onChange={(event) => setPriceDraft((draft) => ({ ...draft, minPrice: event.target.value }))}
          />
          <span className="text-base-content/35">–</span>
          <label className="sr-only" htmlFor="filter-max-price">
            Maximum price
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder={meta.priceRange.max ? String(Math.ceil(meta.priceRange.max)) : "Max"}
            className="field-input !px-3"
            value={priceDraft.maxPrice}
            onChange={(event) => setPriceDraft((draft) => ({ ...draft, maxPrice: event.target.value }))}
          />
        </div>
        <div className="mt-2.5 flex items-center gap-2">
          <button type="submit" className="btn-brand flex-1 !py-2 !text-[13px]">
            Apply price
          </button>
          {(priceDraft.minPrice !== "" || priceDraft.maxPrice !== "") && (
            <button
              type="button"
              className="btn-ghost-brand !px-2.5 !py-2 !text-[13px]"
              onClick={() => {
                setPriceDraft({ minPrice: "", maxPrice: "" });
                updateParams({ minPrice: "", maxPrice: "" });
              }}
            >
              Reset
            </button>
          )}
        </div>
      </form>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-base-300/80 bg-base-200/40 px-3.5 py-3">
        <span>
          <span className="block text-sm font-bold text-base-content">Featured only</span>
          <span className="block text-xs text-base-content/55">Hand-picked by our team</span>
        </span>
        <input
          type="checkbox"
          className="toggle toggle-sm toggle-primary"
          checked={params.featured}
          onChange={(event) => updateParams({ featured: event.target.checked ? "true" : "" })}
          aria-label="Show featured listings only"
        />
      </label>

      {hasActiveFilters && (
        <button type="button" onClick={clearAll} className="btn-ghost-brand w-full !justify-start !text-rose-700 hover:!bg-rose-50">
          <RotateCcw className="h-4 w-4" /> Reset all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page pb-16 pt-8 sm:pt-10">
      {/* Page intro */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Tag className="h-3.5 w-3.5" /> Browse marketplace
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-base-content sm:text-[2.15rem]">
            {categoryName ? `${categoryName} on Bechedaw` : "Find your next great deal"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60">
            Every listing is checked by our admin team before going live. Filter by category, price, condition and
            location to find exactly what you need.
          </p>
        </div>
      </div>

      {/* Search bar */}
      <form
        role="search"
        className="mt-6"
        onSubmit={(event) => {
          event.preventDefault();
          updateParams({ search: searchInput.trim() });
          setFiltersOpen(false);
        }}
      >
        <label className="relative block">
          <span className="sr-only">Search listings by title, description or location</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-base-content/40" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onFocus={() => {
              inputFocused.current = true;
            }}
            onBlur={() => {
              inputFocused.current = false;
            }}
            placeholder="Search laptops, motorbikes, guitars, sarees…"
            className="h-13 w-full rounded-2xl border border-base-300 bg-base-100 py-3.5 pl-12 pr-28 text-[15px] text-base-content shadow-[0_8px_30px_rgba(22,48,43,0.05)] outline-none transition placeholder:text-base-content/40 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                updateParams({ search: "" });
              }}
              aria-label="Clear search"
              className="absolute right-[5.6rem] top-1/2 -translate-y-1/2 rounded-full p-1.5 text-base-content/45 transition hover:bg-base-200 hover:text-base-content"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            Search
          </button>
        </label>
      </form>

      <div className="mt-8 grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="soft-card sticky top-24 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-base-content">
                <SlidersHorizontal className="h-4 w-4 text-brand-700" /> Filters
              </h2>
              {hasActiveFilters && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-800">
                  {activeFilters.length} active
                </span>
              )}
            </div>
            {metaFetch.loading ? (
              <div className="space-y-4" role="status" aria-label="Loading filters">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="space-y-2">
                    <div className="skeleton-shimmer h-3.5 w-20 rounded-lg" />
                    <div className="skeleton-shimmer h-11 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            ) : (
              filterPanel
            )}
          </div>
        </aside>

        {/* Results */}
        <section aria-label="Listings" ref={resultsRef} className="min-w-0 scroll-mt-24">
          {/* Mobile filter toggle + toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                className="inline-flex items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-sm font-bold text-base-content/80 transition hover:border-brand-600 hover:text-brand-800 lg:hidden"
              >
                {filtersOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
                Filters
                {activeFilters.length > 0 && (
                  <span className="rounded-full bg-brand-700 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    {activeFilters.length}
                  </span>
                )}
              </button>
              <p className="text-sm text-base-content/60" aria-live="polite">
                {loading && !data ? (
                  "Searching listings…"
                ) : (
                  <>
                    <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span>{" "}
                    {(pagination?.total ?? items.length) === 1 ? "listing" : "listings"} found
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-bold uppercase tracking-wider text-base-content/50">
                Sort
              </label>
              <select
                id="sort-select"
                className="field-select !h-10 !w-auto !rounded-xl !py-0 !text-sm"
                value={params.sort}
                onChange={(event) => updateParams({ sort: event.target.value })}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mobile / tablet filter panel */}
          {filtersOpen && (
            <div className="animate-fade-up mb-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm lg:hidden">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-base-content">
                <SlidersHorizontal className="h-4 w-4 text-brand-700" /> Refine your search
              </h2>
              {metaFetch.loading ? (
                <div className="space-y-4" role="status" aria-label="Loading filters">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="skeleton-shimmer h-11 w-full rounded-xl" />
                  ))}
                </div>
              ) : (
                filterPanel
              )}
            </div>
          )}

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => {
                    if (filter.key === "search") setSearchInput("");
                    if (filter.key === "price") setPriceDraft({ minPrice: "", maxPrice: "" });
                    updateParams(filter.clear);
                  }}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-700/20 bg-brand-50 py-1 pl-3 pr-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100"
                  aria-label={`Remove filter ${filter.label}`}
                >
                  <span className="truncate">{filter.label}</span>
                  <X className="h-3.5 w-3.5 shrink-0" />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="ml-1 text-xs font-bold text-rose-700 underline-offset-2 hover:underline">
                Clear all
              </button>
            </div>
          )}

          {loading && !data ? (
            <ListingGridSkeleton count={8} />
          ) : error ? (
            <ErrorState error={error} onRetry={reload} title="Listings didn't load" />
          ) : items.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No listings match your filters"
              description={
                params.search
                  ? `We couldn't find anything for “${params.search}”. Try a different keyword or remove a filter.`
                  : "Try widening your price range or removing a filter to see more pre-loved finds."
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={clearAll} className="btn-brand">
                    <RotateCcw className="h-4 w-4" /> Clear all filters
                  </button>
                  <Link href="/categories" className="btn-outline-brand">
                    Browse categories
                  </Link>
                </div>
              }
            />
          ) : (
            <>
              <div className={`transition-opacity duration-200 ${loading ? "pointer-events-none opacity-60" : "opacity-100"}`}>
                <ListingGrid items={items} />
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="mt-10 flex flex-col items-center gap-3">
                  <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={changePage} />
                  <p className="text-xs font-medium text-base-content/50">
                    Page {pagination.page} of {pagination.totalPages} · Showing {items.length} of {pagination.total}{" "}
                    listings
                  </p>
                </div>
              )}

              {hasActiveFilters && (
                <div className="mt-8 rounded-2xl border border-dashed border-base-300 bg-base-200/30 px-5 py-4 text-center text-sm text-base-content/60">
                  <MapPin className="mr-1 inline h-4 w-4 text-brand-600" />
                  Can&apos;t find it? Ask the{" "}
                  <Link href="/contact" className="font-bold text-brand-800 underline-offset-2 hover:underline">
                    Bechedaw team
                  </Link>{" "}
                  or try a broader search.
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
