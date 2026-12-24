"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Handshake,
  Leaf,
  PackageCheck,
  Scale,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tag,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { SAFETY_TIPS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

const VALUES = [
  {
    icon: Handshake,
    title: "Community first",
    description:
      "Bechedaw means বেচে দাও — “sell it away”. We built a marketplace around neighbours helping neighbours, not anonymous strangers.",
    tone: "bg-brand-50 text-brand-700",
  },
  {
    icon: ShieldCheck,
    title: "Trust by design",
    description:
      "Sellers are reviewed by admins, listings are checked before going live and every payment is verified on the server — not in the browser.",
    tone: "bg-sky-50 text-sky-700",
  },
  {
    icon: Scale,
    title: "Fair for everyone",
    description:
      "Free listings, transparent BDT prices and verified reviews. Buyers get honest descriptions; sellers get buyers who are ready to pay.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: Leaf,
    title: "Better for the planet",
    description:
      "Every pre-loved laptop, chair or bicycle that changes hands keeps useful things in use for longer and out of landfill.",
    tone: "bg-emerald-50 text-emerald-700",
  },
];

const COLLAGE = [
  { src: "/images/seed/product-sofa.jpg", alt: "Pre-loved sofa", className: "col-span-2 row-span-2" },
  { src: "/images/seed/product-macbook.jpg", alt: "MacBook for sale", className: "col-span-1 row-span-1" },
  { src: "/images/seed/category-fashion.jpg", alt: "Fashion finds", className: "col-span-1 row-span-1" },
  { src: "/images/seed/product-guitar.jpg", alt: "Guitar on Bechedaw", className: "col-span-1 row-span-1" },
  { src: "/images/seed/product-bicycle.jpg", alt: "Bicycle", className: "col-span-1 row-span-1" },
];

export default function AboutPage() {
  const { data } = useFetch(() => api("/stats/public"), []);
  const stats = data?.stats;
  const statItems = [
    { label: "Live listings", value: stats ? formatNumber(stats.liveListings) : "…", icon: Tag },
    { label: "Verified sellers", value: stats ? formatNumber(stats.approvedSellers) : "…", icon: BadgeCheck },
    { label: "Completed orders", value: stats ? formatNumber(stats.completedOrders) : "…", icon: PackageCheck },
    { label: "Verified reviews", value: stats ? formatNumber(stats.reviews) : "…", icon: Star },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 bg-grid-soft opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 top-52 h-72 w-72 rounded-full bg-coral-500/10 blur-3xl" aria-hidden="true" />

        <div className="container-page relative grid items-center gap-12 lg:grid-cols-12">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="lg:col-span-6">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5 text-coral-500" /> About Bechedaw
            </span>
            <h1 className="mt-5 text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-base-content sm:text-5xl">
              We&apos;re building Bangladesh&apos;s{" "}
              <span className="text-gradient">friendliest community marketplace</span>.
            </h1>
            <p className="mt-3 font-bangla text-lg font-semibold text-brand-800">বেচে দাও — give your things a second story.</p>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-base-content/65">
              Bechedaw.com started with a simple observation: most of us have perfectly good things sitting unused at
              home, while someone a few kilometres away is looking for exactly that. We connect those two people — with
              verified sellers, admin-reviewed listings and payments that are checked on our server before anyone ships
              anything.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/listings" className="btn-brand group !px-6 !py-3.5">
                Explore the marketplace <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/become-seller" className="btn-outline-brand !px-6 !py-3.5">
                <Store className="h-4 w-4" /> Become a seller
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[520px]">
              <div className="absolute inset-4 rounded-[2.5rem] bg-gradient-to-br from-brand-600 to-coral-500 opacity-90" aria-hidden="true" />
              <div className="relative grid aspect-[4/3] grid-cols-3 grid-rows-3 gap-2.5 p-5 sm:gap-3 sm:p-7">
                {COLLAGE.map((image, index) => (
                  <div
                    key={image.src}
                    className={`overflow-hidden rounded-2xl border-[3px] border-white bg-sand-100 shadow-lg ${image.className} ${
                      index === 0 ? "rounded-[1.6rem]" : ""
                    }`}
                  >
                    <SmartImage src={image.src} alt={image.alt} className="h-full w-full object-cover" />
                  </div>
                ))}
                <div className="col-span-1 row-span-1 flex flex-col items-center justify-center rounded-2xl border-[3px] border-white bg-white/95 p-2 text-center shadow-lg">
                  <span className="text-xl font-extrabold text-brand-800 sm:text-2xl">2k+</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Happy locals</span>
                </div>
              </div>
              <div className="animate-float-slow absolute -bottom-5 left-4 flex items-center gap-2.5 rounded-2xl border border-base-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:left-8">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-base-content">Every payment verified</p>
                  <p className="text-[10px] text-base-content/50">Server-side confirmation, every time</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="pb-4">
        <div className="container-page">
          <div className="grid grid-cols-2 gap-3 rounded-3xl border border-base-300/70 bg-base-100/85 p-3 shadow-[0_10px_40px_rgba(22,48,43,0.06)] sm:gap-4 sm:p-4 lg:grid-cols-4">
            {statItems.map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 rounded-2xl px-3 py-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <stat.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xl font-extrabold tracking-tight text-base-content sm:text-2xl">{stat.value}</p>
                  <p className="text-xs font-semibold text-base-content/55">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission + values */}
      <section className="section-pad">
        <div className="container-page">
          <SectionHeading
            eyebrow="What we stand for"
            title="A marketplace that feels local, safe and human"
            description="Four principles guide every product decision we make — from how sellers get approved to how payments are confirmed."
            align="center"
          />
          <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06} className="h-full">
                <div className="flex h-full flex-col rounded-3xl border border-base-300/70 bg-base-100 p-6 shadow-[0_8px_30px_rgba(22,48,43,0.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(22,48,43,0.09)]">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${value.tone}`}>
                    <value.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold text-base-content">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/60">{value.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="relative scroll-mt-24 overflow-hidden bg-sand-100/80 py-16 sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <span className="eyebrow">
              <ShieldCheck className="h-3.5 w-3.5" /> Safety at Bechedaw
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-base-content sm:text-[2.1rem]">
              Trust isn&apos;t a badge. It&apos;s how the whole thing works.
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-base-content/65">
              We combine human moderation with server-side checks so buyers and sellers can focus on the deal, not on
              worrying whether the other side will show up.
            </p>
            <ul className="mt-6 space-y-3">
              {SAFETY_TIPS.map((tip) => (
                <li key={tip} className="flex items-start gap-3 rounded-2xl border border-base-300/70 bg-base-100 px-4 py-3.5 text-sm leading-relaxed text-base-content/75">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {tip}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: BadgeCheck, title: "Seller verification", text: "Business details and a document are reviewed by an admin before any listing goes live." },
                { icon: ShieldCheck, title: "Verified payments", text: "Payment success is confirmed with the gateway and recorded on our server — never trusted from the browser." },
                { icon: PackageCheck, title: "Delivery confirmation", text: "Buyers confirm receipt after the seller ships. Reviews unlock only after a delivered, paid order." },
                { icon: Scale, title: "Fair moderation", text: "Admins can reject, feature or remove listings, refund orders and remove abusive reviews." },
              ].map((item) => (
                <div key={item.title} className="rounded-3xl border border-base-300/70 bg-base-100 p-5 shadow-sm">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 text-base font-extrabold text-base-content">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-base-content/60">{item.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="section-pad !pb-10">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-brand-900 via-brand-800 to-neutral px-6 py-11 text-center text-white shadow-xl sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-2xl font-extrabold leading-tight sm:text-[2rem]">
                Whether you&apos;re clearing a room or hunting for a deal, you&apos;re welcome here.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70">
                Join buyers and verified sellers across Bangladesh. It takes less than a minute to get started.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/register" className="btn-coral !px-6 !py-3.5">
                  Create a free account
                </Link>
                <Link href="/become-seller" className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15">
                  <Store className="h-4 w-4" /> See how selling works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
