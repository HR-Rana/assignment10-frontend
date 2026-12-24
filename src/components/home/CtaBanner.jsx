import Link from "next/link";
import { ArrowRight, BadgeCheck, CheckCircle2, Store } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const SELLER_PERKS = [
  "Free listings with up to 5 photos each",
  "Your own seller dashboard with sales analytics",
  "Orders and payouts tracked from confirmation to delivery",
  "Buyers find you through search, categories and the AI assistant",
];

export default function CtaBanner() {
  return (
    <section className="pb-4 pt-16 sm:pt-20">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-900 via-brand-800 to-neutral px-6 py-12 text-white shadow-2xl sm:px-10 lg:px-14 lg:py-16">
            <div className="pointer-events-none absolute -left-16 -top-20 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 right-10 h-80 w-80 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" aria-hidden="true" />

            <div className="relative grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="eyebrow eyebrow-coral">
                  <Store className="h-3.5 w-3.5" /> Ready when you are
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl">
                  Got something gathering dust? <br className="hidden sm:block" />
                  Turn it into someone&apos;s next favourite find.
                </h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/70">
                  Join a growing community of verified sellers across Bangladesh. Apply in a few minutes, get approved
                  by our team, and start listing the same day.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link href="/become-seller" className="btn-coral group !px-6 !py-3.5 text-base">
                    Start Selling <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/listings"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-6 py-3.5 text-base font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"
                  >
                    Explore Listings
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
                  <p className="inline-flex items-center gap-2 text-sm font-extrabold text-white">
                    <BadgeCheck className="h-4 w-4 text-amber-300" /> Why sellers love Bechedaw
                  </p>
                  <ul className="mt-4 space-y-3">
                    {SELLER_PERKS.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5 text-sm leading-relaxed text-white/80">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {perk}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/become-seller"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-white underline-offset-4 transition hover:text-amber-200 hover:underline"
                  >
                    See how becoming a seller works <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
