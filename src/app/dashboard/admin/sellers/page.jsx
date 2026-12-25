import { Suspense } from "react";
import { PageLoading } from "@/components/ui/Skeleton";
import AdminSellersClient from "./AdminSellersClient";

export const metadata = {
  title: "Sellers & Applications",
  description: "Review seller applications, approve or reject applicants and monitor seller performance.",
  robots: { index: false, follow: false },
};

export default function AdminSellersPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading sellers…" />}>
      <AdminSellersClient />
    </Suspense>
  );
}
