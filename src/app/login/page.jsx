import { Suspense } from "react";
import LoginClient from "./LoginClient";
import { PageLoading } from "@/components/ui/Skeleton";

export const metadata = {
  title: "Log in",
  description: "Log in to your Bechedaw.com account to shop, track orders, manage listings and more.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading login…" />}>
      <LoginClient />
    </Suspense>
  );
}
