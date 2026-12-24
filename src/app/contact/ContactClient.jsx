"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Store,
  Truck,
} from "lucide-react";
import { Spinner } from "@/components/ui/Skeleton";
import { SITE } from "@/lib/constants";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address"),
  subject: z.string().min(1, "Please choose a topic"),
  message: z.string().trim().min(10, "Please write at least 10 characters so we can help properly").max(1000, "Message must be at most 1000 characters"),
});

const TOPICS = [
  "General question",
  "Buying help",
  "Selling & payouts",
  "Report a listing or user",
  "Payment or refund issue",
  "Technical problem",
];

const FAQS = [
  {
    question: "How do I become a seller?",
    answer:
      "Create an account choosing “I want to Sell”, then complete the short Become a Seller application in your dashboard with your business name, description and a document. An admin reviews it — once approved, you can publish listings right away.",
  },
  {
    question: "Why is my listing pending?",
    answer:
      "Every new or edited listing is reviewed by our admin team before it appears in the marketplace. You'll receive a notification as soon as it is approved — or with feedback if changes are needed.",
  },
  {
    question: "How do payments work?",
    answer:
      "Click Buy Now on a listing, confirm your delivery details and you'll be taken to the payment gateway. The amount always comes from the listing in our database, and your order is only marked as paid after the server verifies the transaction.",
  },
  {
    question: "Can I cancel an order?",
    answer:
      "Yes — unpaid pending orders can be cancelled anytime from My Orders in your dashboard. If you've already paid and there's a problem with the item, contact the seller via the order page or reach out to support for a refund.",
  },
  {
    question: "How do reviews work?",
    answer:
      "Only buyers with a paid, delivered order can leave a review, and each order can be reviewed once. That keeps ratings honest and useful for everyone.",
  },
];

export default function ContactClient() {
  const [sent, setSent] = useState(false);
  const [faqOpen, setFaqOpen] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", subject: TOPICS[0], message: "" } });

  const onSubmit = async (values) => {
    // The contact form is a front-end demo: there is no mail service configured on the API.
    await new Promise((resolve) => setTimeout(resolve, 650));
    toast.success("Message sent! Our support team will get back to you soon.");
    setSent({ name: values.name.split(" ")[0], subject: values.subject });
    reset();
  };

  return (
    <div className="relative overflow-hidden pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50/80 to-transparent" aria-hidden="true" />
      <div className="container-page relative pt-10 sm:pt-14">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-2xl">
          <span className="eyebrow">
            <MessageCircle className="h-3.5 w-3.5" /> Contact us
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-base-content sm:text-[2.5rem] sm:leading-[1.1]">
            We&apos;re here to help — <span className="text-gradient">talk to the Bechedaw team</span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-base-content/65">
            Questions about an order, a pending listing or becoming a seller? Send us a message or use the quick links
            below — real humans from Dhaka reply to every enquiry.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-7 lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* Info column */}
          <div className="space-y-4">
            <div className="soft-card space-y-4 p-6">
              <h2 className="text-base font-extrabold text-base-content">Reach us directly</h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-base-content/45">Email</p>
                    <a href={`mailto:${SITE.email}`} className="text-sm font-bold text-base-content transition hover:text-brand-700">
                      {SITE.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coral-50 text-coral-600">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-base-content/45">Phone &amp; WhatsApp</p>
                    <a href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`} className="text-sm font-bold text-base-content transition hover:text-brand-700">
                      {SITE.phone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-base-content/45">Office</p>
                    <p className="text-sm font-semibold leading-relaxed text-base-content/80">{SITE.address}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-base-content/45">Support hours</p>
                    <p className="text-sm font-semibold text-base-content/80">Saturday – Thursday, 9:00 am – 6:00 pm</p>
                    <p className="text-xs text-base-content/50">Friday: emergency order issues only</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="soft-card space-y-2 p-5">
              <h2 className="mb-1 text-sm font-extrabold text-base-content">Quick self-service</h2>
              {[
                { href: "/dashboard/user/orders", icon: Truck, label: "Track my orders", hint: "Delivery status & payment receipts" },
                { href: "/become-seller", icon: Store, label: "Become a seller", hint: "Requirements, review steps & FAQ" },
                { href: "/listings", icon: MessageCircle, label: "Browse the marketplace", hint: "Find what you're looking for" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-base-200/60"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-base-200 text-base-content/65 transition group-hover:bg-brand-700 group-hover:text-white">
                    <link.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-base-content">{link.label}</span>
                    <span className="block truncate text-xs text-base-content/50">{link.hint}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-base-content/30 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
                </Link>
              ))}
            </div>
          </div>

          {/* Form + FAQ */}
          <div className="min-w-0 space-y-7">
            <div className="soft-card p-6 sm:p-8">
              {sent ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <h2 className="mt-4 text-xl font-extrabold text-base-content">Thanks{sent.name ? `, ${sent.name}` : ""} — message received!</h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
                    We&apos;ve logged your message about <span className="font-bold text-base-content/80">“{sent.subject}”</span>.
                    Our support team replies within one business day at the email address you provided.
                  </p>
                  <button type="button" onClick={() => setSent(false)} className="btn-outline-brand mt-6">
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-extrabold tracking-tight text-base-content">Send us a message</h2>
                  <p className="mt-1.5 text-sm text-base-content/55">Fill in the form and we&apos;ll get back within one business day.</p>
                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="field-label">
                          Full name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Your name"
                          className="field-input"
                          aria-invalid={errors.name ? "true" : undefined}
                          {...register("name")}
                        />
                        {errors.name && <p className="field-error">{errors.name.message}</p>}
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="field-label">
                          Email address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          className="field-input"
                          aria-invalid={errors.email ? "true" : undefined}
                          {...register("email")}
                        />
                        {errors.email && <p className="field-error">{errors.email.message}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="field-label">
                        What is this about?
                      </label>
                      <select id="contact-subject" className="field-select" aria-invalid={errors.subject ? "true" : undefined} {...register("subject")}>
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                      {errors.subject && <p className="field-error">{errors.subject.message}</p>}
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="contact-message" className="field-label">
                          Message
                        </label>
                        <span className="mb-1.5 text-[11px] text-base-content/40">Max 1000 characters</span>
                      </div>
                      <textarea
                        id="contact-message"
                        rows={5}
                        placeholder="Tell us what happened, include an order or listing reference if you have one…"
                        className="field-textarea"
                        aria-invalid={errors.message ? "true" : undefined}
                        {...register("message")}
                      />
                      {errors.message && <p className="field-error">{errors.message.message}</p>}
                    </div>

                    <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs leading-relaxed text-base-content/50">
                        We only use your email to reply to this enquiry.
                      </p>
                      <button type="submit" disabled={isSubmitting} className="btn-brand !px-6 !py-3">
                        {isSubmitting ? <Spinner /> : <Send className="h-4 w-4" />}
                        {isSubmitting ? "Sending…" : "Send message"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* FAQ */}
            <div className="soft-card p-6 sm:p-8">
              <h2 className="text-xl font-extrabold tracking-tight text-base-content">Frequently asked questions</h2>
              <p className="mt-1.5 text-sm text-base-content/55">Quick answers to the things people ask us most.</p>
              <div className="mt-5 divide-y divide-base-200">
                {FAQS.map((faq, index) => {
                  const open = faqOpen === index;
                  return (
                    <div key={faq.question} className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setFaqOpen(open ? -1 : index)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-4 rounded-xl px-2 py-3 text-left text-sm font-extrabold text-base-content transition hover:text-brand-800"
                      >
                        {faq.question}
                        <ChevronDown className={`h-4 w-4 shrink-0 text-base-content/40 transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && <p className="px-2 pb-3.5 text-sm leading-relaxed text-base-content/65">{faq.answer}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
