"use client";

import Link from "next/link";
import { ArrowUpRight, Shapes } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import SectionHeading from "./SectionHeading";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

function CategorySkeleton() {
  return (
    <div className="skeleton-shimmer h-44 rounded-3xl sm:h-52" aria-hidden="true" />
  );
}

export default function PopularCategories() {
  const { data, loading, error, reload } = useFetch(() => api("/categories"), []);
  const categories = (data?.categories || []).slice(0, 8);

  return (
    <section className="section-pad relative">
      <div className="container-page">
        <SectionHeading
          eyebrow="Explore by category"
          title="Popular categories, one click away"
          description="From gadgets to handloom, discover what your neighbours are buying and selling right now."
          action="/categories"
        />

        <div className="mt-9">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4" role="status" aria-label="Loading categories">
              {Array.from({ length: 8 }).map((_, index) => (
                <CategorySkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <ErrorState error={error} onRetry={reload} title="Categories didn't load" />
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Shapes}
              title="No categories yet"
              description="An admin can add marketplace categories from the admin dashboard."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Reveal key={category.id} delay={index * 0.05}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-3xl border border-base-300/60 bg-neutral p-5 text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:h-52"
                  >
                    <SmartImage
                      src={category.image}
                      alt={category.name}
                      className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-110 group-hover:opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral/95 via-neutral/35 to-transparent" aria-hidden="true" />
                    <span className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur transition group-hover:border-coral-500 group-hover:bg-coral-500">
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                    <div className="relative">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/65">
                        {category.listingCount} {category.listingCount === 1 ? "live listing" : "live listings"}
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold leading-tight sm:text-xl">{category.name}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
