import { Suspense } from "react";
import { PageLoading } from "@/components/ui/Skeleton";
import AdminListingsClient from "./AdminListingsClient";

export const metadata = {
  title: "Moderate Listings",
  description: "Approve, reject, feature and remove marketplace listings.",
  robots: { index: false, follow: false },
};

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading listings…" />}>
      <AdminListingsClient />
    </Suspense>
  );
}
