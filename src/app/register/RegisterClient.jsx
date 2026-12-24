"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { dashboardHomeFor } from "@/lib/constants";
import { safeNext } from "@/lib/format";

const schema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(128, "Password must be at most 128 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter (A–Z)")
      .regex(/[a-z]/, "Include at least one lowercase letter (a–z)"),
    confirmPassword: z.string().min(1, "Please re-enter your password"),
    terms: z.boolean().refine((value) => value === true, "Please accept the Terms & Conditions to continue."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const PASSWORD_RULES = [
  { key: "length", label: "At least 6 characters", test: (value) => value.length >= 6 },
  { key: "upper", label: "One uppercase letter (A–Z)", test: (value) => /[A-Z]/.test(value) },
  { key: "lower", label: "One lowercase letter (a–z)", test: (value) => /[a-z]/.test(value) },
  { key: "strong", label: "Bonus: a number or symbol", test: (value) => /[\d\W_]/.test(value) },
];

const STRENGTH = [
  { label: "Too weak", color: "bg-rose-500", text: "text-rose-700" },
  { label: "Weak", color: "bg-rose-500", text: "text-rose-700" },
  { label: "Fair", color: "bg-amber-500", text: "text-amber-700" },
  { label: "Good", color: "bg-lime-500", text: "text-lime-700" },
  { label: "Strong", color: "bg-emerald-600", text: "text-emerald-700" },
];

const INTENTS = [
  {
    value: "buy",
    title: "I want to Buy",
    subtitle: "Shop pre-loved finds",
    description: "Browse listings, save favourites, pay securely and leave verified reviews.",
    icon: ShoppingBag,
    active: "border-brand-700 bg-brand-50 ring-2 ring-brand-700/15",
    iconActive: "bg-brand-700 text-white",
  },
  {
    value: "sell",
    title: "I want to Sell",
    subtitle: "Turn clutter into cash",
    description: "Get a pending seller account, submit your documents and start listing after approval.",
    icon: Store,
    active: "border-coral-500 bg-coral-50 ring-2 ring-coral-500/15",
    iconActive: "bg-coral-500 text-white",
  },
];

export default function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, signUp } = useAuth();

  const next = safeNext(searchParams.get("next"));
  const initialIntent = searchParams.get("intent") === "sell" ? "sell" : "buy";
  const [intent, setIntent] = useState(initialIntent);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", terms: false },
  });

  const passwordValue = watch("password") || "";
  const passedRules = PASSWORD_RULES.filter((rule) => rule.test(passwordValue)).length;
  const strength = passwordValue ? STRENGTH[Math.min(passedRules, 4)] : null;

  useEffect(() => {
    if (!authLoading && user) router.replace(dashboardHomeFor(user));
  }, [authLoading, user, router]);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await signUp({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        intent,
      });
      toast.success(
        intent === "sell"
          ? "Seller account created! Finish your seller application to start listing."
          : "Welcome to Bechedaw! Your buyer account is ready.",
      );
      const destination = next || (intent === "sell" ? "/dashboard/user/become-seller?welcome=1" : "/dashboard/user");
      router.replace(destination);
    } catch (error) {
      const message = error?.message || "Could not create your account. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  };

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <AuthLayout
      side="register"
      title="Create your free account"
      subtitle="Choose how you'd like to use Bechedaw. You can start buying right away — sellers are activated after a quick admin review."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Account type */}
        <fieldset>
          <legend className="field-label">I&apos;m here to…</legend>
          <div role="radiogroup" aria-label="Account type" className="grid gap-3 sm:grid-cols-2">
            {INTENTS.map((option) => {
              const selected = intent === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setIntent(option.value)}
                  className={`relative rounded-2xl border-2 p-3.5 text-left transition ${
                    selected ? option.active : "border-base-300 bg-base-100 hover:border-brand-600/40"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                        selected ? option.iconActive : "bg-base-200 text-base-content/55"
                      }`}
                    >
                      <option.icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold text-base-content">{option.title}</span>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                        {option.subtitle}
                      </span>
                    </span>
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-base-content/60">{option.description}</span>
                  {selected && (
                    <span className="absolute right-2.5 top-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-700 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {intent === "sell" && (
            <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2.5 text-xs leading-relaxed text-coral-600">
              <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Selling needs one more step: after signup you&apos;ll submit your business details and a document for admin
              approval. Until then your account is a pending seller.
            </p>
          )}
        </fieldset>

        <div>
          <label htmlFor="reg-name" className="field-label">
            Full name
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Nusrat Jahan"
              className="field-input !pl-10"
              aria-invalid={errors.name ? "true" : undefined}
              {...register("name")}
            />
          </div>
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="reg-email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="field-input !pl-10"
              aria-invalid={errors.email ? "true" : undefined}
              {...register("email")}
            />
          </div>
          {errors.email && <p className="field-error">{errors.email.message}</p>}
          <p className="mt-1.5 text-xs text-base-content/45">Each email can only be used for one Bechedaw account.</p>
        </div>

        <div>
          <label htmlFor="reg-password" className="field-label">
            Password
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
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

          {/* Strength + rules */}
          <div className="mt-2.5 rounded-xl border border-base-300/70 bg-base-200/35 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-1 gap-1" aria-hidden="true">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1.5 flex-1 rounded-full transition ${
                      passwordValue && passedRules > index ? strength?.color : "bg-base-300"
                    }`}
                  />
                ))}
              </div>
              {strength && <span className={`text-[11px] font-extrabold ${strength.text}`}>{strength.label}</span>}
            </div>
            <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(passwordValue);
                return (
                  <li
                    key={rule.key}
                    className={`flex items-center gap-1.5 text-[11px] font-semibold ${passed ? "text-emerald-700" : "text-base-content/50"}`}
                  >
                    {passed ? <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} /> : <X className="h-3.5 w-3.5 shrink-0" />}
                    {rule.label}
                    {rule.key === "strong" && <span className="font-normal text-base-content/35">(optional)</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div>
          <label htmlFor="reg-confirm" className="field-label">
            Confirm password
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/35" />
            <input
              id="reg-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              className="field-input !pl-10"
              aria-invalid={errors.confirmPassword ? "true" : undefined}
              {...register("confirmPassword")}
            />
          </div>
          {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-base-content/70">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-base-300 accent-brand-700"
              aria-invalid={errors.terms ? "true" : undefined}
              {...register("terms")}
            />
            <span>
              I agree to Bechedaw&apos;s{" "}
              <Link href="/terms" target="_blank" className="font-bold text-brand-700 underline-offset-2 hover:underline">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/terms#privacy" target="_blank" className="font-bold text-brand-700 underline-offset-2 hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && <p className="field-error">{errors.terms.message}</p>}
        </div>

        {serverError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
            {serverError}
          </p>
        )}

        <button type="submit" disabled={isSubmitting} className="btn-brand w-full !py-3.5 text-base">
          {isSubmitting ? <Spinner /> : null}
          {isSubmitting ? "Creating your account…" : intent === "sell" ? "Create seller account" : "Create buyer account"}
          {!isSubmitting && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-base-content/60">
        Already have an account?{" "}
        <Link href={loginHref} className="font-extrabold text-brand-700 underline-offset-2 hover:underline">
          Log in instead
        </Link>
      </p>
    </AuthLayout>
  );
}
