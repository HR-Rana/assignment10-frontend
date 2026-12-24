"use client";

import { BadgeCheck, Bot, CircleDollarSign, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "./SectionHeading";
import { openAssistant } from "@/components/assistant/assistantBus";

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Verified sellers only",
    description:
      "Every seller submits a business profile and document for admin review. Rejected or banned accounts never reach the marketplace.",
    tone: "bg-brand-50 text-brand-700",
  },
  {
    icon: ShieldCheck,
    title: "Payments verified on the server",
    description:
      "Checkout totals are calculated from the database — never from the browser. Payments are confirmed with the gateway before an order is marked paid.",
    tone: "bg-sky-50 text-sky-700",
  },
  {
    icon: UserCheck,
    title: "Human-moderated listings",
    description:
      "New and edited listings are checked by our admin team before going live, so you browse real products with real photos.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: CircleDollarSign,
    title: "Zero listing fees",
    description:
      "List as many items as you like for free. Prices are in Bangladeshi Taka and there are no hidden charges for buyers.",
    tone: "bg-coral-50 text-coral-600",
  },
];

export default function WhyChoose() {
  return (
    <section className="section-pad">
      <div className="container-page">
        <SectionHeading
          eyebrow="Why Bechedaw"
          title="A safer, friendlier way to buy and sell locally"
          description="We combine community trust with modern tooling — so both sides of every deal feel confident."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-6">
          {/* AI Assistant highlight */}
          <Reveal className="lg:col-span-4">
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-7 text-white shadow-xl sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" aria-hidden="true" />
              <div className="relative grid items-center gap-8 md:grid-cols-2">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85">
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" /> AI shopping assistant
                  </span>
                  <h3 className="mt-4 text-2xl font-extrabold leading-tight sm:text-[1.75rem]">
                    Meet Bechedaw Assistant — your personal shopping guide
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/70">
                    Tell it what you&apos;re looking for and your budget. It searches our live catalogue and recommends
                    only real listings — never made-up products or prices.
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-white/80">
                    {["Understands budgets, conditions and categories", "Shows real listings with live prices", "Built with Google Gemini and a smart local fallback"].map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" /> {line}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => openAssistant()}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-brand-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-50"
                  >
                    <Bot className="h-4 w-4" /> Ask the Assistant
                  </button>
                </div>

                {/* Mini chat preview */}
                <div className="relative hidden md:block" aria-hidden="true">
                  <div className="ml-auto w-full max-w-[280px] rounded-3xl border border-white/15 bg-white/10 p-3.5 backdrop-blur">
                    <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-coral-500 px-3.5 py-2 text-xs font-semibold text-white">
                      Laptop for university under ৳50,000?
                    </div>
                    <div className="mt-3 w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-xs leading-relaxed text-base-content shadow-lg">
                      Great news! Here are 2 real listings that fit your budget…
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <div className="flex-1 rounded-xl bg-white/95 p-1.5 text-base-content shadow">
                        <div className="h-14 w-full rounded-lg bg-sand-200" />
                        <p className="mt-1.5 truncate px-1 text-[10px] font-bold">Dell Latitude 5490</p>
                        <p className="px-1 text-[10px] font-extrabold text-brand-800">৳38,500</p>
                      </div>
                      <div className="flex-1 rounded-xl bg-white/95 p-1.5 text-base-content shadow">
                        <div className="h-14 w-full rounded-lg bg-sand-200" />
                        <p className="mt-1.5 truncate px-1 text-[10px] font-bold">HP EliteBook 840</p>
                        <p className="px-1 text-[10px] font-extrabold text-brand-800">৳42,000</p>
                      </div>
                    </div>
                  </div>
                  <div className="animate-float-slow absolute -left-2 top-6 rounded-2xl border border-white/20 bg-white/95 px-3 py-2 text-[11px] font-bold text-base-content shadow-xl">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" /> Grounded in real listings
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={0.05 * (index + 1)} className={index === 0 ? "lg:col-span-2" : "lg:col-span-2"}>
              <div className="group flex h-full flex-col rounded-[2rem] border border-base-300/70 bg-base-100 p-7 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition duration-300 hover:-translate-y-1 hover:border-brand-600/20 hover:shadow-[0_18px_44px_rgba(22,48,43,0.09)]">
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${feature.tone}`}>
                  <feature.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-base-content">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/60">{feature.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
