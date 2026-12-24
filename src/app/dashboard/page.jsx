"use client";

import { PageLoading } from "@/components/ui/Skeleton";

/** The dashboard shell redirects this route to the dashboard that matches the user's role. */
export default function DashboardIndexPage() {
  return <PageLoading label="Opening your dashboard…" />;
}
