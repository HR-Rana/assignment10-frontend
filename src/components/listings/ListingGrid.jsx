"use client";

import ListingCard from "./ListingCard";

/** Responsive grid of listings. Renders nothing when `items` is empty. */
export default function ListingGrid({ items = [], className = "", compact = false }) {
  if (!items.length) return null;
  return (
    <div
      className={`grid grid-cols-1 gap-5 ${
        compact ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      } ${className}`}
    >
      {items.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
