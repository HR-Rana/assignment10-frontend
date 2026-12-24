import { Suspense } from "react";
import { PageLoading } from "@/components/ui/Skeleton";
import BecomeSellerClient from "./BecomeSellerClient";

export const metadata = {
  title: "Become a Seller",
  description: "Submit your Bechedaw seller application and track its review status.",
  robots: { index: false, follow: false },
};

export default function BecomeSellerDashboardPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading your seller application…" />}>
      <BecomeSellerClient />
    </Suspense>
  );
}
