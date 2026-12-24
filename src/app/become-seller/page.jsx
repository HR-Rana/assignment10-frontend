"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  CreditCard,
  FileText,
  PackageCheck,
  Rocket,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";

const BENEFITS = [
  {
    icon: CircleDollarSign,
    title: "Zero listing fees",
    description: "List as many items as you want for free. Keep the full sale price — no commissions on your first listings.",
    tone: "bg-brand-50 text-brand-700",
  },
  {
    icon: TrendingUp,
    title: "A dashboard that works for you",
    description: "See views, sales, revenue trends and top-performing listings with charts powered by MongoDB aggregations.",
    tone: "bg-sky-50 text-sky-700",
  },
  {
    icon: ShieldCheck,
    title: "Verified buyer payments",
    description: "Payments are checked on our server before an order is marked paid. No more sending items on promises.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: Users,
    title: "Buyers who are looking for you",
    description: "Your listings appear in search, category pages, the featured section and Bechedaw's AI shopping assistant.",
    tone: "bg-coral-50 text-coral-600",
  },
];

const STEPS = [
  {
    icon: UserPlus,
    title: "Create a seller account",
    description: "Sign up and choose “I want to Sell”. Your account starts as a pending seller — buying still works as normal.",
  },
  {
    icon: FileText,
    title: "Submit your application",
    description: "From your dashboard, add your business name, a short description and a clear photo or PDF of your NID / trade document.",
  },
  {
    icon: ShieldCheck,
    title: "Wait for admin review",
    description: "Our moderation team checks every application. You'll get a notification with the decision — and feedback if anything needs fixing.",
  },
  {
    icon: Rocket,
    title: "List, sell & get paid",
    description: "Once approved, publish listings (each is reviewed before going live), ship orders and watch your sales grow.",
  },
];

const REQUIREMENTS = [
  "A valid Bangladeshi phone number and a reachable delivery/pickup location",
  "Business name (your shop name or your own name) and a 20+ character description of what you sell",
  "A clear NID, trade licence or similar document (JPG, PNG, WEBP or PDF, up to 3 MB)",
  "Honest listings: real photos of the actual item, accurate condition and description",
  "Commitment to ship or arrange delivery promptly after a buyer pays",
];

const RULES = [
  "Counterfeit, stolen, recalled or prohibited items are never allowed",
  "No off-platform payment requests — buyers must pay through Bechedaw checkout",
  "Edited listings go back into the review queue before returning to the marketplace",
  "Repeated violations can get a listing removed or an account banned by an admin",
];

const FAQS = [
  {
    q: "How long does seller approval take?",
    a: "Applications are usually reviewed within one business day. You'll get an in-app notification when an admin approves or rejects your application.",
  },
  {
    q: "Can I still buy while my application is pending?",
    a: "Absolutely. A pending seller account is a full buyer account — you can browse, save favourites, checkout and leave reviews while you wait.",
  },
  {
    q: "What happens if my application is rejected?",
    a: "You'll see the admin's feedback on your Become a Seller page. You keep your buyer account, can fix the issue and submit a fresh application at any time.",
  },
  {
    q: "Why is my new listing pending?",
    a: "Every listing is checked by an admin before going live so buyers can trust what they see. You'll be notified as soon as it's approved or if changes are requested.",
  },
  {
    q: "How do refunds work?",
    a: "If a paid order is refunded by an admin, the payment and order are marked refunded. If your item was still marked sold and no other paid order exists, it returns to live automatically.",
  },
];

export default function BecomeSellerPage() {
  const { user, loading } = useAuth();

  let primary = { href: "/register?intent=sell", label: "Apply to become a seller" };
  let secondary = { href: "/listings", label: "Explore listings" };

  if (user) {
    if (user.role === "admin") {
      primary = { href: "/dashboard/admin", label: "Go to admin dashboard" };
    } else if (user.role === "seller" && user.sellerStatus === "approved") {
      primary = { href: "/dashboard/seller/listings/new", label: "Add your next listing" };
      secondary = { href: "/dashboard/seller", label: "Open seller dashboard" };
    } else if (user.sellerStatus === "pending") {
      primary = { href: "/dashboard/user/become-seller", label: "Continue your application" };
      secondary = { href: "/dashboard/user/orders", label: "My orders" };
    } else if (user.sellerStatus === "rejected") {
      primary = { href: "/dashboard/user/become-seller", label: "Update & re-apply" };
      secondary = { href: "/listings", label: "Explore listings" };
    } else {
      primary = { href: "/dashboard/user/become-seller", label: "Start your seller application" };
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 bg-grid-soft opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 -top-10 h-96 w-96 rounded-full bg-coral-500/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 top-48 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />

        <div className="container-page relative grid items-center gap-12 lg:grid-cols-12">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="lg:col-span-6">
            <span className="eyebrow eyebrow-coral">
              <Store className="h-3.5 w-3.5" /> Become a Bechedaw seller
            </span>
            <h1 className="mt-5 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight text-base-content sm:text-5xl">
              Turn the things you no longer need into <span className="text-gradient">someone&apos;s next favourite find</span>.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-base-content/65">
              Whether you&apos;re clearing out a room or running a small shop, Bechedaw gives you a trusted storefront in
              minutes. Apply once, get approved by our team, and start listing for free.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {loading ? (
                <span className="btn-coral !px-6 !py-3.5 opacity-80">
                  <Spinner /> Checking your account…
                </span>
              ) : (
                <Link href={primary.href} className="btn-coral group !px-6 !py-3.5 text-base">
                  {primary.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
              <Link href={secondary.href} className="btn-outline-brand !px-6 !py-3.5">
                {secondary.label}
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-base-content/60">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-brand-600" /> Free to apply
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-brand-600" /> Usually reviewed in 1 business day
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PackageCheck className="h-4 w-4 text-brand-600" /> 5 photos per listing
              </span>
            </div>
            {user && user.role === "seller" && user.sellerStatus === "pending" && (
              <p className="mt-5 inline-flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-relaxed text-amber-900">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                Your seller account is pending. Complete or track your application from your dashboard.
              </p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[520px]">
              <div className="absolute inset-x-8 bottom-0 top-10 rounded-[2.6rem] bg-gradient-to-br from-coral-500 via-brand-600 to-brand-800 opacity-90" aria-hidden="true" />
              <div className="relative grid aspect-[4/3] grid-cols-2 gap-3 p-7 sm:p-10">
                <div className="row-span-2 overflow-hidden rounded-[1.6rem] border-4 border-white bg-sand-100 shadow-2xl">
                  <SmartImage src="/images/seed/product-macbook.jpg" alt="Laptop listed for sale" className="h-full w-full object-cover" />
                </div>
                <div className="overflow-hidden rounded-[1.4rem] border-4 border-white bg-sand-100 shadow-xl">
                  <SmartImage src="/images/seed/product-saree.jpg" alt="Saree listed for sale" className="h-full w-full object-cover" />
                </div>
                <div className="overflow-hidden rounded-[1.4rem] border-4 border-white bg-sand-100 shadow-xl">
                  <SmartImage src="/images/seed/product-guitar.jpg" alt="Guitar listed for sale" className="h-full w-full object-cover" />
                </div>
              </div>
              <div className="animate-float-slow absolute -bottom-5 right-4 flex items-center gap-2.5 rounded-2xl border border-base-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:right-8">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-base-content">First sale in days</p>
                  <p className="text-[10px] text-base-content/50">Sellers get views, sales &amp; revenue analytics</p>
                </div>
              </div>
              <div className="animate-float absolute left-2 top-4 hidden items-center gap-2 rounded-2xl border border-base-200 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex">
                <BadgeCheck className="h-4 w-4 text-brand-600" />
                <span className="text-[11px] font-extrabold text-base-content">Admin-verified seller badge</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section-pad !pt-4">
        <div className="container-page">
          <SectionHeading
            eyebrow="Why sell on Bechedaw"
            title="Everything you need to sell with confidence"
            description="We handle the tricky parts — payments, moderation, notifications and analytics — so you can focus on your items."
            align="center"
          />
          <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit, index) => (
              <Reveal key={benefit.title} delay={index * 0.06} className="h-full">
                <div className="flex h-full flex-col rounded-3xl border border-base-300/70 bg-base-100 p-6 shadow-[0_8px_30px_rgba(22,48,43,0.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(22,48,43,0.09)]">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${benefit.tone}`}>
                    <benefit.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold text-base-content">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/60">{benefit.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="relative overflow-hidden bg-sand-100/80 py-16 sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" aria-hidden="true" />
        <div className="container-page relative">
          <SectionHeading
            eyebrow="How approval works"
            title="From application to first sale in four steps"
            description="We keep sellers verified so buyers keep coming back. Here's exactly what happens after you click Apply."
            align="center"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.07} className="h-full">
                <div className="relative flex h-full flex-col rounded-3xl border border-base-300/70 bg-base-100 p-6 shadow-[0_8px_30px_rgba(22,48,43,0.05)]">
                  <span className="absolute right-5 top-4 text-4xl font-extrabold tracking-tight text-brand-700/10">
                    0{index + 1}
                  </span>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold leading-snug text-base-content">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/60">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Guidelines */}
      <section id="guidelines" className="section-pad scroll-mt-24">
        <div className="container-page grid gap-7 lg:grid-cols-2">
          <Reveal>
            <div className="soft-card h-full p-6 sm:p-8">
              <span className="eyebrow">
                <FileText className="h-3.5 w-3.5" /> What you&apos;ll need
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content">Seller requirements</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/60">
                Have these ready before you open the Become a Seller form in your dashboard — it takes about five
                minutes.
              </p>
              <ul className="mt-5 space-y-3">
                {REQUIREMENTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 rounded-2xl bg-base-200/45 px-4 py-3 text-sm leading-relaxed text-base-content/75">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-dashed border-brand-700/25 bg-brand-50/70 px-4 py-3.5 text-xs leading-relaxed text-brand-900">
                <Upload className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Your document is stored securely with your application and is only visible to admins reviewing it.
                  Images and PDFs up to 3 MB are accepted.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="soft-card h-full p-6 sm:p-8">
              <span className="eyebrow eyebrow-coral">
                <ShieldCheck className="h-3.5 w-3.5" /> Marketplace rules
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content">Listing guidelines</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/60">
                A few simple rules keep Bechedaw safe and trustworthy for everyone. Breaking them can get listings
                rejected or accounts restricted.
              </p>
              <ul className="mt-5 space-y-3">
                {RULES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 rounded-2xl bg-base-200/45 px-4 py-3 text-sm leading-relaxed text-base-content/75">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-coral-500" /> {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-2xl bg-neutral p-4 text-xs leading-relaxed text-white/75">
                <p className="flex items-center gap-1.5 font-extrabold text-white">
                  <CreditCard className="h-4 w-4 text-amber-300" /> How payouts work
                </p>
                <p className="mt-1.5">
                  Buyers pay through Bechedaw&apos;s verified checkout. You&apos;ll see every paid order in Sales &amp;
                  Orders, ship it, and mark it shipped so the buyer can confirm delivery.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ + CTA */}
      <section className="pb-14">
        <div className="container-page grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="soft-card p-6 sm:p-8">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" /> Seller FAQ
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-base-content">Questions before you apply?</h2>
            <div className="mt-4 divide-y divide-base-200">
              {FAQS.map((faq, index) => (
                <details key={faq.q} className="group py-1" open={index === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-1 py-3 text-sm font-extrabold text-base-content marker:content-none hover:text-brand-800">
                    {faq.q}
                    <span className="text-lg leading-none text-base-content/35 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-1 pb-3.5 text-sm leading-relaxed text-base-content/65">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-900 via-brand-800 to-neutral p-7 text-white shadow-xl sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" aria-hidden="true" />
            <div className="relative">
              <span className="eyebrow eyebrow-coral">Ready when you are</span>
              <h2 className="mt-4 text-2xl font-extrabold leading-tight sm:text-[1.8rem]">
                Your first listing is five minutes away.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Apply today and our team will review your seller profile. Once approved, you can list your first item
                and reach buyers across Bangladesh.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                {!loading && (
                  <Link href={primary.href} className="btn-coral group !px-6 !py-3.5 text-base">
                    {primary.label}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-6 py-3.5 text-base font-bold text-white backdrop-blur transition hover:bg-white/15"
                >
                  Talk to support
                </Link>
              </div>
              <p className="mt-5 text-xs text-white/45">
                Already have an account? Log in and open <span className="font-bold text-white/70">Become a Seller</span>{" "}
                from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
