"use client";

import { MessageSquareQuote, Quote } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import StarRating from "@/components/ui/StarRating";
import Reveal from "@/components/ui/Reveal";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import SectionHeading from "./SectionHeading";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { formatDate } from "@/lib/format";

function TestimonialSkeleton() {
  return (
    <div className="soft-card flex h-full flex-col p-6" aria-hidden="true">
      <div className="skeleton-shimmer h-4 w-28 rounded-lg" />
      <div className="mt-4 space-y-2.5">
        <div className="skeleton-shimmer h-3.5 w-full rounded-lg" />
        <div className="skeleton-shimmer h-3.5 w-11/12 rounded-lg" />
        <div className="skeleton-shimmer h-3.5 w-2/3 rounded-lg" />
      </div>
      <div className="mt-6 flex items-center gap-3 border-t border-base-200 pt-4">
        <div className="skeleton-shimmer h-10 w-10 rounded-full" />
        <div className="space-y-2">
          <div className="skeleton-shimmer h-3.5 w-28 rounded-lg" />
          <div className="skeleton-shimmer h-3 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const { data, loading, error, reload } = useFetch(() => api("/reviews/testimonials?limit=6"), []);
  const items = data?.items || [];

  return (
    <section className="relative overflow-hidden bg-sand-100/80 py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-coral-500/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />

      <div className="container-page relative">
        <SectionHeading
          eyebrow="Real reviews, real people"
          title="What the Bechedaw community is saying"
          description="Every testimonial below comes from a verified, delivered order. Reviews can only be left after a buyer confirms delivery."
          align="center"
        />

        <div className="mt-11">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading testimonials">
              {Array.from({ length: 6 }).map((_, index) => (
                <TestimonialSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <ErrorState error={error} onRetry={reload} title="Testimonials didn't load" />
          ) : items.length === 0 ? (
            <EmptyState
              icon={MessageSquareQuote}
              title="No reviews yet"
              description="Verified reviews from delivered orders will appear here as the community starts trading."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {items.map((review, index) => (
                <Reveal key={review.id} delay={Math.min(index, 5) * 0.06} className="h-full">
                  <figure className="soft-card relative flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(22,48,43,0.1)]">
                    <Quote className="absolute right-5 top-5 h-9 w-9 text-brand-700/10" aria-hidden="true" />
                    <StarRating value={review.rating} size={15} />
                    <blockquote className="mt-3.5 flex-1 text-sm leading-relaxed text-base-content/75">
                      “{review.comment}”
                    </blockquote>
                    {review.listing?.title && (
                      <p className="mt-4 inline-flex w-fit max-w-full items-center gap-1.5 truncate rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-800">
                        Bought: <span className="truncate">{review.listing.title}</span>
                      </p>
                    )}
                    <figcaption className="mt-4 flex items-center gap-3 border-t border-base-200 pt-4">
                      <Avatar src={review.reviewer?.profileImage} name={review.reviewer?.name || "Buyer"} size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-base-content">{review.reviewer?.name || "Verified buyer"}</p>
                        <p className="truncate text-xs text-base-content/55">
                          {review.reviewerLocation || "Bangladesh"} · {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
