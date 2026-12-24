"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/StatCard";
import ListingForm from "@/components/seller/ListingForm";

export default function EditListingPage() {
  const params = useParams();
  const id = params?.id;

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/seller/listings"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to my listings
      </Link>

      <PageHeader
        eyebrow="Seller workspace"
        title="Edit listing"
        description="Update the details or photos of your listing. Saving sends it back for a quick admin review before it returns to the marketplace."
      />

      <ListingForm mode="edit" listingId={id} />
    </div>
  );
}
