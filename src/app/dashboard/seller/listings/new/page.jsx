import Link from "next/link";
import { ArrowLeft, CirclePlus } from "lucide-react";
import { PageHeader } from "@/components/ui/StatCard";
import ListingForm from "@/components/seller/ListingForm";

export const metadata = {
  title: "Add Listing",
  description: "Publish a new listing on Bechedaw.com.",
  robots: { index: false, follow: false },
};

export default function NewListingPage() {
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
        title="Add a new listing"
        description="Share clear photos, an honest description and a fair price. Your listing goes live as soon as an admin approves it."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800">
            <CirclePlus className="h-3.5 w-3.5" /> New listing · pending review
          </span>
        }
      />

      <ListingForm mode="create" />
    </div>
  );
}
