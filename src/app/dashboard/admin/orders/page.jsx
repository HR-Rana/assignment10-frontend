import { Suspense } from "react";
import { PageLoading } from "@/components/ui/Skeleton";
import AdminOrdersClient from "./AdminOrdersClient";

export const metadata = {
  title: "Orders",
  description: "Search and filter every order on Bechedaw and open one for refunds.",
  robots: { index: false, follow: false },
};

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading orders…" />}>
      <AdminOrdersClient />
    </Suspense>
  );
}
