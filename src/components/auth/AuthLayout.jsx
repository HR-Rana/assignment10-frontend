"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { BadgeCheck, CheckCircle2, Quote, ShieldCheck, Sparkles, Star } from "lucide-react";
import Logo from "@/components/ui/Logo";

const BULLETS = {
  login: [
    "Track your orders from payment to delivery",
    "Save favourites and get notified about price drops",
    "Sellers get a full dashboard with sales analytics",
  ],
  register: [
    "Free to join — buy or sell in your own neighbourhood",
    "Server-verified payments on every checkout",
    "Admin-reviewed sellers and listings for peace of mind",
  ],
};

const STEPS = ["Create your account", "Browse or list your first item", "Pay securely & confirm delivery"];

export default function AuthLayout({ side = "login", title, subtitle, children }) {
  const bullets = BULLETS[side] || BULLETS.login;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="grid overflow-hidden rounded-[2.25rem] border border-base-300/70 bg-base-100 shadow-[0_20px_70px_rgba(22,48,43,0.1)] lg:min-h-[660px] lg:grid-cols-[1.02fr_1fr]">
        {/* Brand panel */}
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative hidden overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-neutral p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12"
        >
          <div className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" aria-hidden="true" />

          <div className="relative">
            <Logo textClass="text-[1.35rem] text-white" />
            <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {side === "register" ? "Join the community" : "Welcome back"}
            </span>
            <h2 className="mt-4 max-w-md text-[2rem] font-extrabold leading-[1.12] tracking-tight xl:text-[2.35rem]">
              {side === "register" ? (
                <>
                  Buy smarter. Sell faster.{" "}
                  <span className="text-amber-300">Right in your community.</span>
                </>
              ) : (
                <>
                  Good to see you again at <span className="text-amber-300">Bechedaw</span>.
                </>
              )}
            </h2>
            <p className="mt-3 max-w-sm font-bangla text-base font-semibold text-white/70">বেচে দাও, নতুন কিছু খুঁজে নাও।</p>

            <ul className="mt-7 space-y-3">
              {bullets.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-white/80">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {line}
                </li>
              ))}
            </ul>

            {side === "register" && (
              <ol className="mt-8 space-y-3">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-semibold text-white/85 backdrop-blur">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-extrabold text-amber-300">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="relative mt-10">
            {side === "login" ? (
              <figure className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <Quote className="h-5 w-5 text-amber-300" />
                <blockquote className="mt-2 text-sm leading-relaxed text-white/85">
                  “Sold my old MacBook in two days and bought a bike for my commute. The verified payment flow made both
                  deals feel completely safe.”
                </blockquote>
                <figcaption className="mt-3 flex items-center gap-2 text-xs font-bold text-white/70">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-coral-500 text-[11px] font-extrabold text-white">
                    RH
                  </span>
                  Rahim Uddin · Buyer &amp; Seller, Dhaka
                </figcaption>
              </figure>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                  <p className="inline-flex items-center gap-1.5 text-lg font-extrabold">
                    <ShieldCheck className="h-4 w-4 text-amber-300" /> 100%
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">Server-verified payments</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                  <p className="inline-flex items-center gap-1.5 text-lg font-extrabold">
                    <BadgeCheck className="h-4 w-4 text-amber-300" /> Verified
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">Admin-approved sellers</p>
                </div>
              </div>
            )}
            <div className="mt-4 flex items-center gap-2 text-xs text-white/50">
              <span className="inline-flex items-center gap-0.5 text-amber-300">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-3 w-3 fill-current" />
                ))}
              </span>
              Loved by local buyers &amp; sellers across Bangladesh
            </div>
          </div>
        </motion.aside>

        {/* Form panel */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 xl:px-14"
        >
          <div className="mx-auto w-full max-w-md">
            <div className="lg:hidden">
              <Logo />
            </div>
            <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-base-content sm:text-[1.85rem]">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-base-content/60">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </motion.section>
      </div>

      <p className="mt-6 text-center text-xs text-base-content/45">
        Protected by Bechedaw&apos;s secure authentication. By continuing you agree to our{" "}
        <Link href="/terms" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
          Terms &amp; Conditions
        </Link>
        .
      </p>
    </div>
  );
}
