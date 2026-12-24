"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { SITE } from "@/lib/constants";

/* Brand glyphs are inlined because lucide-react no longer ships brand icons. The X mark is the new X logo. */
function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function FacebookIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

function YoutubeIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Popular Categories", href: "/categories" },
  { label: "About Bechedaw", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Become a Seller", href: "/become-seller" },
];

const SUPPORT_LINKS = [
  { label: "Help & Contact", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/terms#privacy" },
  { label: "Safety Tips", href: "/about#safety" },
  { label: "Seller Guidelines", href: "/become-seller#guidelines" },
];

const SOCIALS = [
  { label: "Bechedaw on X", href: "https://x.com/bechedaw", icon: XLogo, isX: true },
  { label: "Bechedaw on Facebook", href: "https://facebook.com/bechedaw", icon: FacebookIcon },
  { label: "Bechedaw on Instagram", href: "https://instagram.com/bechedaw", icon: InstagramIcon },
  { label: "Bechedaw on LinkedIn", href: "https://linkedin.com/company/bechedaw", icon: LinkedinIcon },
  { label: "Bechedaw on YouTube", href: "https://youtube.com/@bechedaw", icon: YoutubeIcon },
];

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  if (pathname.startsWith("/dashboard")) return null;

  const handleNewsletter = (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubscribing(true);
    setTimeout(() => {
      setSubscribing(false);
      setEmail("");
      toast.success("You're on the list! Fresh deals are coming to your inbox soon.");
    }, 500);
  };

  return (
    <footer className="no-print relative mt-16 overflow-hidden bg-neutral text-neutral-content">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-coral-500/15 blur-3xl" aria-hidden="true" />

      <div className="container-page relative py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo textClass="text-[1.4rem] text-white" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              Bechedaw.com is Bangladesh&apos;s friendly community marketplace — sell what you no longer need, discover
              pre-loved treasures nearby, and pay securely with verified sellers and real reviews.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {SOCIALS.map(({ label, href, icon: Icon, isX }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/75 transition hover:-translate-y-0.5 hover:bg-white/15 hover:text-white ${
                    isX ? "hover:border-white/40" : ""
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" />
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-white/45">
              Follow <span className="font-bold text-white/70">@bechedaw</span> on X for new listings and seller tips.
            </p>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/65 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-white/65 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter + contact */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white">Stay in the loop</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Weekly picks, price drops and seller tips — straight to your inbox. No spam, unsubscribe anytime.
            </p>
            <form onSubmit={handleNewsletter} className="mt-4 flex flex-col gap-2 sm:flex-row" noValidate>
              <label className="relative flex-1">
                <span className="sr-only">Email address</span>
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/10 pl-10 pr-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-brand-500 focus:bg-white/15"
                />
              </label>
              <button
                type="submit"
                disabled={subscribing}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-coral-500 px-5 text-sm font-bold text-white transition hover:bg-coral-600 disabled:opacity-60"
              >
                <Send className="h-4 w-4" /> {subscribing ? "Joining…" : "Subscribe"}
              </button>
            </form>

            <ul className="mt-6 space-y-2.5 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> {SITE.address}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-500" />
                <a href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`} className="transition hover:text-white">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-500" />
                <a href={`mailto:${SITE.email}`} className="transition hover:text-white">
                  {SITE.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/50 lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} Bechedaw.com — All rights reserved. Made with care in Bangladesh.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-white/40">Secure payments:</span>
            {["bKash", "Nagad", "SSLCommerz", "Visa", "Mastercard"].map((method) => (
              <span key={method} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-semibold text-white/70">
                {method}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/terms#privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/contact" className="transition hover:text-white">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
