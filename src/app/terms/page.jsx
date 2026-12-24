import Link from "next/link";
import { ArrowRight, FileText, ShieldCheck, Scale } from "lucide-react";
import { SITE } from "@/lib/constants";

export const metadata = {
  title: "Terms & Conditions",
  description: "Bechedaw.com Terms of Service, marketplace rules, refund policy and Privacy Policy.",
};

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of these terms",
    paragraphs: [
      "By creating a Bechedaw.com account, browsing listings, buying an item or applying to become a seller, you agree to these Terms & Conditions and our Privacy Policy. If you do not agree, please do not use the marketplace.",
      "You must be at least 18 years old (or have permission from a parent or guardian) and provide accurate information when registering. You are responsible for keeping your login credentials private.",
    ],
  },
  {
    id: "accounts",
    title: "2. Accounts and roles",
    paragraphs: [
      "Every member starts as a buyer. Choosing “I want to Sell” at signup or submitting a seller application makes your account a pending seller — you can keep buying while our team reviews your application.",
      "Sellers are approved, rejected or restricted by Bechedaw admins. Buyers can be warned, banned or promoted to admin in cases of fraud, abuse or repeated policy violations. Banned accounts cannot access the marketplace API.",
    ],
  },
  {
    id: "buying",
    title: "3. Buying on Bechedaw",
    paragraphs: [
      "Listings are offers from independent sellers. Bechedaw reviews listings before they go live but does not own or manufacture the items. Condition labels (Brand New, Like New, Used, Refurbished) are provided by the seller and should be checked against the description and photos.",
      "When you click Buy Now you create an order and are taken to the payment gateway. Always inspect the item as soon as you receive it and confirm delivery only after you have done so. Confirming delivery lets you leave one verified review per order.",
      "You can cancel an unpaid pending order at any time from My Orders. Paid orders can only be refunded by an admin when there is a genuine problem such as a non-delivery or a significantly misdescribed item.",
    ],
  },
  {
    id: "selling",
    title: "4. Selling on Bechedaw",
    paragraphs: [
      "Approved sellers may create listings with up to five images. Every new or edited listing is reviewed by an admin before it is visible in the marketplace. Editing a live listing pauses it and sends it back for review.",
      "You must own the item you list, use real photos of the actual item, price it honestly in Bangladeshi Taka, and ship or arrange delivery promptly after a buyer's payment is confirmed. Listings with confirmed or shipped orders cannot be edited until those orders are closed.",
    ],
  },
  {
    id: "payments",
    title: "5. Payments, fees and refunds",
    paragraphs: [
      "Order amounts are always calculated on Bechedaw's server from the listing in our database — never from the browser. A payment is only treated as successful after the server verifies the transaction with the payment gateway and records it against the order.",
      "Each payment attempt receives a unique transaction ID. Submitting the same transaction more than once does not create duplicate payments. Cancelled or refunded orders cannot be paid again.",
      "Listing on Bechedaw is free. If a paid order is refunded, the payment record and order are marked as refunded and the item may return to live automatically if no other paid order exists for it.",
    ],
  },
  {
    id: "prohibited",
    title: "6. Prohibited items and behaviour",
    paragraphs: [
      "You may not list or attempt to trade: counterfeit goods, stolen property, weapons, drugs, prescription medicines, adult products, recalled or dangerous items, or anything illegal under Bangladeshi law.",
      "Asking buyers to pay outside Bechedaw, impersonating another person, manipulating reviews, scraping the service or interfering with its security is strictly prohibited and may be reported to the authorities where appropriate.",
    ],
  },
  {
    id: "moderation",
    title: "7. Moderation and enforcement",
    paragraphs: [
      "Admins may approve, reject, feature or remove listings; approve, reject or restrict seller applications; ban or unban users; cancel or refund orders; and delete reviews that are abusive, spam or fraudulent.",
      "We aim to apply these powers fairly and consistently. Where a listing or application is rejected, we try to include a clear reason so you can put things right.",
    ],
  },
  {
    id: "liability",
    title: "8. Service availability and liability",
    paragraphs: [
      "Bechedaw is provided on an “as is” and “as available” basis. We work hard to keep the marketplace safe and available, but we do not guarantee uninterrupted access or that every listing will be free of errors.",
      "To the fullest extent permitted by law, Bechedaw is not liable for indirect or consequential losses arising from a transaction between a buyer and a seller. Our total liability for any claim is limited to the amount of the order concerned.",
      "We may update these terms as the marketplace evolves. Material changes will be announced on this page, and continued use after an update means you accept the revised terms.",
    ],
  },
];

const PRIVACY = [
  {
    title: "What we collect",
    body: "Account details (name, email, hashed password via BetterAuth, optional photo, phone and address), listings you publish, orders and shipping details, payment transaction records (never full card numbers — those stay with the gateway), reviews, notifications and wishlist items.",
  },
  {
    title: "How we use it",
    body: "To operate your account, fulfil orders, verify payments, review seller applications, send in-app notifications, prevent fraud and show aggregated analytics on dashboards. We do not sell your personal data.",
  },
  {
    title: "Cookies and sessions",
    body: "Bechedaw uses a first-party, HTTP-only session cookie to keep you logged in. API calls are authenticated with a short-lived signed JWT. We do not use advertising trackers.",
  },
  {
    title: "Third-party services",
    body: "Payment transactions may be processed by SSLCommerz. The Bechedaw Assistant sends your message and relevant public listing data to Google Gemini when an API key is configured; locally it runs without sending data anywhere. Both are used only to deliver the service.",
  },
  {
    title: "Your choices",
    body: "You can update your profile details at any time from Profile Settings, remove wishlist items, and contact us to request deletion of your account. Some order and payment records may be retained where required for legal or accounting purposes.",
  },
];

export default function TermsPage() {
  const toc = [...SECTIONS.map((section) => ({ id: section.id, title: section.title })), { id: "privacy", title: "9. Privacy Policy" }];

  return (
    <div className="relative overflow-hidden pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/80 to-transparent" aria-hidden="true" />
      <div className="container-page relative pt-10 sm:pt-14">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <Scale className="h-3.5 w-3.5" /> Legal
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-base-content sm:text-[2.5rem] sm:leading-[1.1]">
            Terms &amp; Conditions and <span className="text-gradient">Privacy Policy</span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-base-content/65">
            Plain-language rules for buying and selling on Bechedaw.com. Last updated: December 2026.
          </p>
        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* TOC */}
          <aside className="hidden lg:block">
            <nav className="soft-card sticky top-24 p-5" aria-label="On this page">
              <p className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-base-content/45">
                <FileText className="h-3.5 w-3.5" /> On this page
              </p>
              <ul className="space-y-1">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block rounded-lg px-2.5 py-2 text-[13px] font-semibold leading-snug text-base-content/65 transition hover:bg-brand-50 hover:text-brand-800"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Content */}
          <div className="min-w-0 space-y-6">
            <div className="soft-card space-y-8 p-6 sm:p-9">
              {SECTIONS.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  <h2 className="text-lg font-extrabold tracking-tight text-base-content sm:text-xl">{section.title}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)} className="mt-3 text-sm leading-relaxed text-base-content/70">
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <section id="privacy" className="soft-card scroll-mt-24 p-6 sm:p-9">
              <span className="eyebrow">
                <ShieldCheck className="h-3.5 w-3.5" /> Privacy Policy
              </span>
              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-base-content">9. How we handle your data</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {PRIVACY.map((item) => (
                  <div key={item.title} className="rounded-2xl bg-base-200/45 p-4">
                    <h3 className="text-sm font-extrabold text-base-content">{item.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-base-content/65">{item.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-brand-700/15 bg-brand-50/70 p-6 sm:p-7">
              <h2 className="text-lg font-extrabold text-brand-900">Questions about these terms?</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-brand-900/70">
                Email us at{" "}
                <a href={`mailto:${SITE.email}`} className="font-bold underline-offset-2 hover:underline">
                  {SITE.email}
                </a>{" "}
                or use the contact page — we&apos;re happy to clarify anything.
              </p>
              <Link href="/contact" className="btn-brand mt-4">
                Contact support <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
