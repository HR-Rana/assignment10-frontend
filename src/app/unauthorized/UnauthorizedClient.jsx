"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { ArrowLeft, Clock, Lock, LogIn, ShieldAlert, Store } from "lucide-react";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { dashboardHomeFor } from "@/lib/constants";

const REASONS = {
  banned: {
    icon: ShieldAlert,
    title: "Your account has been suspended",
    message:
      "An admin has restricted this account for breaking Bechedaw's marketplace rules. If you believe this was a mistake, please contact our support team.",
    tone: "bg-rose-50 text-rose-700",
  },
  seller: {
    icon: Clock,
    title: "Seller approval required",
    message:
      "This page is only available to approved sellers. Complete your seller application (or wait for the admin review) and you'll get access as soon as you're approved.",
    tone: "bg-amber-50 text-amber-700",
  },
  role: {
    icon: Lock,
    title: "You don't have permission to view this page",
    message:
      "Your account doesn't have access to this area. Each dashboard on Bechedaw is reserved for a specific role — use the button below to go to your own dashboard.",
    tone: "bg-brand-50 text-brand-700",
  },
};

export default function UnauthorizedClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, signOut } = useAuth();
  const [switching, setSwitching] = useState(false);

  const reasonKey = searchParams.get("reason");
  const reason = REASONS[reasonKey] || REASONS.role;
  const Icon = reason.icon;

  const switchAccount = async () => {
    setSwitching(true);
    await signOut();
    toast.success("Logged out. You can now sign in with a different account.");
    router.push("/login");
  };

  return (
    <div className="container-page flex min-h-[64vh] items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-base-300/70 bg-base-100 p-7 text-center shadow-[0_20px_60px_rgba(22,48,43,0.1)] sm:p-10"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-coral-500/10 blur-3xl" aria-hidden="true" />
        <span className="absolute right-6 top-5 select-none text-6xl font-extrabold tracking-tighter text-base-content/[0.04]">
          401
        </span>

        <span className={`relative mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl ${reason.tone}`}>
          <Icon className="h-8 w-8" />
        </span>
        <p className="relative mt-4 text-xs font-extrabold uppercase tracking-[0.16em] text-coral-600">Access restricted</p>
        <h1 className="relative mt-2 text-2xl font-extrabold tracking-tight text-base-content sm:text-[1.75rem]">{reason.title}</h1>
        <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-base-content/60">{reason.message}</p>

        {!loading && user && (
          <div className="relative mx-auto mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-base-200/60 px-4 py-2.5 text-xs text-base-content/65">
            <span>
              Signed in as <span className="font-extrabold text-base-content">{user.name}</span> ({user.email})
            </span>
            {user.role === "seller" && user.sellerStatus !== "approved" && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                Seller {user.sellerStatus || "pending"}
              </span>
            )}
          </div>
        )}

        <div className="relative mt-7 flex flex-col justify-center gap-2.5 sm:flex-row sm:flex-wrap">
          {user && (
            <Link href={dashboardHomeFor(user)} className="btn-brand !px-5 !py-3">
              Go to my dashboard
            </Link>
          )}
          {reasonKey === "seller" && user && user.role !== "admin" && (
            <Link href="/dashboard/user/become-seller" className="btn-coral !px-5 !py-3">
              <Store className="h-4 w-4" /> Seller application
            </Link>
          )}
          {!user ? (
            <Link href="/login" className="btn-brand !px-5 !py-3">
              <LogIn className="h-4 w-4" /> Log in
            </Link>
          ) : (
            <button
              type="button"
              onClick={switchAccount}
              disabled={switching}
              className="btn-outline-brand !px-5 !py-3 disabled:opacity-60"
            >
              {switching ? <Spinner /> : <LogIn className="h-4 w-4" />} Switch account
            </button>
          )}
          <Link href="/" className="btn-ghost-brand !px-5 !py-3">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>

        <p className="relative mt-6 text-xs text-base-content/45">
          Need help?{" "}
          <Link href="/contact" className="font-bold text-brand-700 underline-offset-2 hover:underline">
            Contact support
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
