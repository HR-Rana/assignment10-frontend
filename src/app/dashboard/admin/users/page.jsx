import { Suspense } from "react";
import { PageLoading } from "@/components/ui/Skeleton";
import AdminUsersClient from "./AdminUsersClient";

export const metadata = {
  title: "Manage Users",
  description: "Search, ban, restore and promote Bechedaw accounts.",
  robots: { index: false, follow: false },
};

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading users…" />}>
      <AdminUsersClient />
    </Suspense>
  );
}
