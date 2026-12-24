import { Suspense } from "react";
import UnauthorizedClient from "./UnauthorizedClient";
import { PageLoading } from "@/components/ui/Skeleton";

export const metadata = {
  title: "Access restricted",
  description: "You don't have permission to view this page.",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <Suspense fallback={<PageLoading label="Checking permissions…" />}>
      <UnauthorizedClient />
    </Suspense>
  );
}
