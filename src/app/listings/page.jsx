import { Suspense } from "react";
import BrowseClient from "@/components/listings/BrowseClient";
import { PageLoading } from "@/components/ui/Skeleton";

export const metadata = {
  title: "Browse Listings",
  description:
    "Search and filter pre-loved electronics, vehicles, fashion, furniture and more from verified sellers across Bangladesh.",
};

export default function ListingsPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading the marketplace…" />}>
      <BrowseClient />
    </Suspense>
  );
}
