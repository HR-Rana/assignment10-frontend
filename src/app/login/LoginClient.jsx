"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, ShieldCheck, Sparkles } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { DEMO_ACCOUNTS, dashboardHomeFor } from "@/lib/constants";
import { safeNext } from "@/lib/format";

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long"),
});

const DEMO_STYLES = {
  Admin: "border-violet-200 bg-violet-50 hover:border-violet-400",
  Seller: "border-brand-200 bg-brand-50 hover:border-brand-500",
  Buyer: "border-amber-200 bg-amber-50 hover:border-amber-400",
};

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const next = safeNext(searchParams.get("next"));
  const registered = searchParams.get("registered") === "1";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  // Already signed in? Skip the form.
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(next || dashboardHomeFor(user));
    }
  }, [authLoading, user, next, router]);

  const fillDemo = (account) => {
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
    setServerError("");
    setShowPassword(false);
    toast.info(`${account.role} demo filled in — press “Log in” to continue.`);
  };

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const signedIn = await signIn({ email: values.email.trim().toLowerCase(), password: values.password });
      toast.success(`Welcome back, ${signedIn.name.split(" ")[0]}!`);
      // The effect above redirects once the user state is set.
    } catch (error) {
      const message = error?.message || "Could not sign you in. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  };

  const registerHref = next ? `/register?next=${encodeURIComponent(next)}` : "/register";

  return (
    <AuthLayout
      side="login"
      title="Log in to your account"
      subtitle="Welcome back! Use your email and password, or pick a demo account below to explore every dashboard instantly."
    >
      {registered && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Your account was created successfully. Please log in to continue.</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="field-input !pl-10"
              aria-invalid={errors.email ? "true" : undefined}
              {...register("email")}
            />
          </div>
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="field-label">
              Password
            </label>
            <span className="mb-1.5 text-xs text-base-content/45" title="Password resets are handled by Bechedaw support">
              Forgot password?
            </span>
          </div>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              className="field-input !pl-10 !pr-11"
              aria-invalid={errors.password ? "true" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-base-content/45 transition hover:bg-base-200 hover:text-base-content"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>

        {serverError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
            {serverError}
          </p>
        )}

        <button type="submit" disabled={isSubmitting} className="btn-brand w-full !py-3.5 text-base">
          {isSubmitting ? <Spinner /> : null}
          {isSubmitting ? "Logging in…" : "Log in"}
          {!isSubmitting && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-base-content/60">
        New to Bechedaw?{" "}
        <Link href={registerHref} className="font-extrabold text-brand-700 underline-offset-2 hover:underline">
          Create a free account
        </Link>
      </p>

      {/* Demo accounts */}
      <div className="mt-7 rounded-2xl border border-base-300/80 bg-base-200/40 p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-coral-500" />
          <p className="text-sm font-extrabold text-base-content">Try a demo account</p>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-base-content/55">
          One click fills in the credentials — then press Log in. All three accounts use the seeded marketplace data.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemo(account)}
              disabled={isSubmitting}
              className={`rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-60 ${
                DEMO_STYLES[account.role] || "border-base-300 bg-base-100"
              }`}
            >
              <span className="block text-xs font-extrabold text-base-content">{account.role}</span>
              <span className="mt-0.5 block truncate text-[11px] text-base-content/60">{account.email}</span>
              <span className="mt-0.5 block text-[10px] font-medium text-base-content/45">{account.hint}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-base-content/45">
          Passwords: <code className="rounded bg-base-100 px-1 py-0.5 font-semibold">Admin@12345</code> for admin,{" "}
          <code className="rounded bg-base-100 px-1 py-0.5 font-semibold">Demo@12345</code> for seller &amp; buyer.
        </p>
      </div>
    </AuthLayout>
  );
}
