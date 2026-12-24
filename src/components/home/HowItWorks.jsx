import Link from "next/link";
import { CreditCard, PackageCheck, Search, UserPlus } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "./SectionHeading";

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create a free account",
    description: "Sign up in seconds as a buyer or a seller. Seller accounts are reviewed by our team to keep the community safe.",
    tone: "bg-brand-50 text-brand-700",
  },
  {
    number: "02",
    icon: Search,
    title: "Find or list an item",
    description: "Search by keyword, category, price, condition or location — or submit your own listing with up to five photos.",
    tone: "bg-sky-50 text-sky-700",
  },
  {
    number: "03",
    icon: CreditCard,
    title: "Pay & track securely",
    description: "Checkout amounts come straight from the listing, and every payment is verified on our server before the order is confirmed.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    number: "04",
    icon: PackageCheck,
    title: "Receive, review & relax",
    description: "Your seller ships the item, you confirm delivery, then leave a verified review to help the next buyer.",
    tone: "bg-coral-50 text-coral-600",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-sand-100/80 py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" aria-hidden="true" />
      <div className="container-page relative">
        <SectionHeading
          eyebrow="How Bechedaw works"
          title="From 'I want it' to 'It's here' in four simple steps"
          description="A marketplace designed to feel effortless for buyers and fair for sellers — with safety built into every step."
          align="center"
        />

        <div className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-12 hidden border-t-2 border-dashed border-brand-700/20 lg:block" aria-hidden="true" />
          {STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.08} className="relative">
              <div className="group relative h-full rounded-3xl border border-base-300/70 bg-base-100 p-6 shadow-[0_8px_30px_rgba(22,48,43,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(22,48,43,0.1)]">
                <span className="absolute right-5 top-4 text-4xl font-extrabold tracking-tight text-brand-700/10">{step.number}</span>
                <span className={`relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${step.tone} ring-8 ring-base-100`}>
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-base-content">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/60">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/register" className="btn-brand !px-6 !py-3">
            Create a free account
          </Link>
          <Link href="/become-seller" className="btn-outline-brand !px-6 !py-3">
            Learn how selling works
          </Link>
        </div>
      </div>
    </section>
  );
}
