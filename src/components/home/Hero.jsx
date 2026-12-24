"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, BadgeCheck, CheckCircle2, PackageCheck, ShieldCheck, Sparkles, Star, Store, Tag } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import StarRating from "@/components/ui/StarRating";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { formatNumber } from "@/lib/format";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const HERO_CARDS = [
  { src: "/images/seed/product-macbook.jpg", alt: "MacBook Air M1 laptop", title: "MacBook Air M1 (2020)", price: "৳72,000", place: "Gulshan, Dhaka" },
  { src: "/images/seed/product-hornet.jpg", alt: "Honda CB Hornet motorcycle", title: "Honda CB Hornet 160R", price: "৳1,45,000", place: "Chattogram" },
  { src: "/images/seed/product-saree.jpg", alt: "Handloom Jamdani saree", title: "Handloom Jamdani Saree", price: "৳8,500", place: "Narayanganj" },
];

const TRUST_AVATARS = [
  "/images/seed/avatar-nusrat.svg",
  "/images/seed/avatar-rahim.svg",
  "/images/seed/avatar-tanvir.svg",
  "/images/seed/avatar-sadia.svg",
];

export default function Hero() {
  const { user } = useAuth();
  const { data, loading } = useFetch(() => api("/stats/public"), []);
  const stats = data?.stats;

  const sellHref = !user
    ? "/become-seller"
    : user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "seller" && user.sellerStatus === "approved"
        ? "/dashboard/seller/listings/new"
        : "/dashboard/user/become-seller";

  const statCards = [
    { label: "Live listings", value: stats ? formatNumber(stats.liveListings) : null, icon: Tag, tone: "bg-brand-50 text-brand-700" },
    { label: "Verified sellers", value: stats ? formatNumber(stats.approvedSellers) : null, icon: BadgeCheck, tone: "bg-sky-50 text-sky-700" },
    { label: "Completed orders", value: stats ? formatNumber(stats.completedOrders) : null, icon: PackageCheck, tone: "bg-amber-50 text-amber-700" },
    { label: "Buyer reviews", value: stats ? formatNumber(stats.reviews) : null, icon: Star, tone: "bg-coral-50 text-coral-600" },
  ];

  return (
    <section className="relative overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-20">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 bg-grid-soft opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-28 top-64 h-80 w-80 rounded-full bg-coral-500/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-1/3 top-10 hidden h-24 w-24 rounded-3xl border border-brand-700/10 bg-white/50 backdrop-blur lg:block" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        {/* Copy */}
        <motion.div variants={container} initial="hidden" animate="show" className="lg:col-span-6 xl:col-span-6">
          <motion.span variants={item} className="eyebrow">
            <Sparkles className="h-3.5 w-3.5 text-coral-500" /> Bangladesh&apos;s community marketplace
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-5 text-[2.2rem] font-extrabold leading-[1.08] tracking-tight text-base-content sm:text-5xl lg:text-[3.35rem]"
          >
            Buy smarter. Sell faster.{" "}
            <span className="relative inline-block">
              <span className="text-gradient">Right in your community.</span>
              <svg className="absolute -bottom-2 left-0 h-3 w-full text-coral-500/70" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 9C70 3 160 2 297 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h1>

          <motion.p variants={item} className="mt-4 font-bangla text-lg font-semibold text-brand-800">
            বেচে দাও, নতুন কিছু খুঁজে নাও।
          </motion.p>

          <motion.p variants={item} className="mt-4 max-w-xl text-[15px] leading-relaxed text-base-content/65 sm:text-base">
            From MacBooks and motorbikes to handloom sarees and textbooks — discover trusted local finds on
            Bechedaw.com, pay through a server-verified checkout, and turn your clutter into cash in minutes.
          </motion.p>

          <motion.div variants={item} className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={sellHref} className="btn-coral group !px-6 !py-3.5 text-base">
              <Store className="h-5 w-5" /> Start Selling
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link href="/listings" className="btn-outline-brand group !px-6 !py-3.5 text-base">
              Explore Listings
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-base-content/60">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-600" /> Server-verified payments
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-brand-600" /> Admin-approved sellers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-brand-600" /> Zero listing fees
            </span>
          </motion.div>

          <motion.div variants={item} className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex -space-x-2.5">
              {TRUST_AVATARS.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-base-100" />
              ))}
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-[11px] font-extrabold text-white ring-2 ring-base-100">
                2k+
              </span>
            </div>
            <div>
              <StarRating value={4.8} size={14} showValue />
              <p className="mt-0.5 text-xs text-base-content/55">Loved by local buyers &amp; sellers across Bangladesh</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Visual collage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 xl:col-span-6"
        >
          <div className="relative mx-auto h-[430px] w-full max-w-[540px] sm:h-[500px] lg:h-[540px] lg:max-w-none">
            <div className="absolute inset-x-6 bottom-2 top-6 rounded-[2.6rem] bg-gradient-to-br from-brand-600 via-brand-500 to-coral-500 opacity-90" aria-hidden="true" />
            <div className="absolute inset-x-10 bottom-6 top-10 rounded-[2.4rem] bg-dots opacity-40" aria-hidden="true" />

            {/* Main card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-0 top-0 z-10 h-[72%] w-[62%] rotate-[2.5deg] overflow-hidden rounded-[1.9rem] border-[5px] border-white bg-sand-100 shadow-2xl"
            >
              <SmartImage src={HERO_CARDS[0].src} alt={HERO_CARDS[0].alt} className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-neutral/85 via-neutral/30 to-transparent p-4 pt-14 text-white">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">Featured today</p>
                <p className="mt-0.5 text-sm font-extrabold sm:text-base">{HERO_CARDS[0].title}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-lg font-extrabold">{HERO_CARDS[0].price}</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold backdrop-blur">{HERO_CARDS[0].place}</span>
                </div>
              </div>
            </motion.div>

            {/* Small top-left card */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              className="absolute left-0 top-[5%] z-10 h-[31%] w-[34%] -rotate-[6deg] overflow-hidden rounded-[1.4rem] border-4 border-white bg-sand-100 shadow-xl"
            >
              <SmartImage src={HERO_CARDS[2].src} alt={HERO_CARDS[2].alt} className="h-full w-full object-cover" />
            </motion.div>

            {/* Bottom-left card */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
              className="absolute bottom-0 left-0 z-10 h-[54%] w-[48%] -rotate-[3deg] overflow-hidden rounded-[1.6rem] border-[5px] border-white bg-sand-100 shadow-2xl"
            >
              <SmartImage src={HERO_CARDS[1].src} alt={HERO_CARDS[1].alt} className="h-full w-full object-cover" />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-lg backdrop-blur">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold text-base-content">{HERO_CARDS[1].title}</p>
                  <p className="text-[10px] text-base-content/55">{HERO_CARDS[1].place}</p>
                </div>
                <span className="shrink-0 text-sm font-extrabold text-brand-800">{HERO_CARDS[1].price}</span>
              </div>
            </motion.div>

            {/* Floating verified chip */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
              className="absolute left-[24%] top-[8%] z-20 hidden items-center gap-2 rounded-2xl border border-white/70 bg-white/95 px-3 py-2 shadow-xl backdrop-blur sm:flex"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-700 text-white">
                <BadgeCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold leading-tight text-base-content">Verified seller</p>
                <p className="text-[10px] leading-tight text-base-content/55">ID &amp; business checked</p>
              </div>
            </motion.div>

            {/* Floating payment chip */}
            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
              className="absolute bottom-[9%] right-0 z-20 flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:bottom-[6%] sm:right-[-2%]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold leading-tight text-base-content">Payment verified</p>
                <p className="text-[10px] leading-tight text-base-content/55">Order confirmed on server</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Live stats strip */}
      <div className="container-page relative mt-12 lg:mt-16">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-base-300/70 bg-base-100/80 p-3 shadow-[0_10px_40px_rgba(22,48,43,0.06)] backdrop-blur sm:gap-4 sm:p-4 lg:grid-cols-4">
          {statCards.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-base-200/50">
              <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                {loading || value === null ? (
                  <Skeleton className="h-6 w-16" />
                ) : (
                  <p className="text-xl font-extrabold tracking-tight text-base-content sm:text-2xl">{value}</p>
                )}
                <p className="text-xs font-semibold text-base-content/55">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
