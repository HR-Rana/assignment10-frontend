import { Suspense } from "react";
import RegisterClient from "./RegisterClient";
import { PageLoading } from "@/components/ui/Skeleton";

export const metadata = {
  title: "Create an account",
  description:
    "Join Bechedaw.com as a buyer or seller. Create a free account to shop pre-loved finds or start selling in your community.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading signup…" />}>
      <RegisterClient />
    </Suspense>
  );
}
