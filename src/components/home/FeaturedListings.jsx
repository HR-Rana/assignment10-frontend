"use client";

import Link from "next/link";
import { Sparkles, PackageOpen } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { ListingGridSkeleton } from "@/components/ui/Skeleton";
import Reveal from "@/components/ui/Reveal";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import SectionHeading from "./SectionHeading";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

export default function FeaturedListings() {
  const { data, loading, error, reload } = useFetch(() => api("/listings?featured=true&limit=8"), []);
  const items = data?.items || [];

  return (
    <section className="section-pad !pt-4">
      <div className="container-page">
        <SectionHeading
          eyebrow="Hand-picked for you"
          title="Featured listings worth a closer look"
          description="Our team spotlights standout items from verified sellers across Bangladesh. New finds are added every week."
          action="/listings"
        />

        <div className="mt-9">
          {loading ? (
            <ListingGridSkeleton count={8} />
          ) : error ? (
            <ErrorState error={error} onRetry={reload} title="Featured listings didn't load" />
          ) : items.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title="No featured listings right now"
              description="Fresh finds are on their way. Explore everything currently live on the marketplace in the meantime."
              action={
                <Link href="/listings" className="btn-brand">
                  Browse all listings
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((listing, index) => (
                <Reveal key={listing.id} delay={Math.min(index, 5) * 0.05} className="h-full">
                  <ListingCard listing={listing} />
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {!loading && !error && items.length > 0 && (
          <div className="mt-10 flex justify-center">
            <Link href="/listings" className="btn-outline-brand group !px-6 !py-3">
              <Sparkles className="h-4 w-4 text-coral-500" /> Discover more listings
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
