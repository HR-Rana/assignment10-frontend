"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  Lock,
  MapPin,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { Skeleton, Spinner } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatBDT, formatDateTime, imageUrl, shortId } from "@/lib/format";

const METHODS = [
  { id: "bkash", label: "bKash", hint: "Mobile wallet", icon: Smartphone },
  { id: "card", label: "Card", hint: "Visa / Mastercard", icon: CreditCard },
  { id: "bank", label: "Bank", hint: "Local transfer", icon: Wallet },
];

export default function MockGatewayPage() {
  const params = useParams();
  const transactionId = params?.transactionId;
  const { user, loading: authLoading, authedApi } = useAuth();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null); // "pay" | "cancel"
  const [actionError, setActionError] = useState("");
  const [method, setMethod] = useState("bkash");
  const [justPaid, setJustPaid] = useState(false);

  const loadSession = useCallback(async () => {
    if (!transactionId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await authedApi(`/payments/mock/${transactionId}`);
      setSession(data.session);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [authedApi, transactionId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    loadSession();
  }, [authLoading, user, loadSession]);

  const confirmPayment = async () => {
    setBusy("pay");
    setActionError("");
    try {
      const data = await authedApi(`/payments/mock/${transactionId}/confirm`, { method: "POST" });
      setJustPaid(true);
      toast.success(data.message || "Payment verified on the server. Your order is confirmed.");
      await loadSession();
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setActionError(err?.message || "The payment could not be confirmed. Please try again.");
      toast.error(err?.message || "The payment could not be confirmed.");
    } finally {
      setBusy(null);
    }
  };

  const cancelPayment = async () => {
    setBusy("cancel");
    setActionError("");
    try {
      await authedApi(`/payments/mock/${transactionId}/cancel`, { method: "POST" });
      toast.info("Payment cancelled. Your order is still pending and nothing was charged.");
      await loadSession();
    } catch (err) {
      setActionError(err?.message || "The payment could not be cancelled. Please try again.");
      toast.error(err?.message || "The payment could not be cancelled.");
    } finally {
      setBusy(null);
    }
  };

  const loginHref = `/login?next=${encodeURIComponent(`/checkout/mock/${transactionId}`)}`;

  /* --------------------------------- Shell --------------------------------- */

  return (
    <div className="relative overflow-hidden pb-16 pt-8 sm:pt-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-brand-50/90 to-transparent" aria-hidden="true" />
      <div className="container-page relative mx-auto max-w-3xl">
        {/* Gateway header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral text-white">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-tight text-base-content">Bechedaw Sandbox Gateway</p>
              <p className="text-[11px] font-semibold text-base-content/50">Local mock checkout · no real money moves</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-extrabold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> Server-verified flow
          </span>
        </div>

        <div className="mt-6">
          {authLoading || (loading && !session && !error && user) ? (
            <div className="soft-card space-y-4 p-6 sm:p-8" role="status" aria-label="Loading payment session">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-10 w-56" />
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : !user ? (
            <div className="soft-card p-8 text-center">
              <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Lock className="h-6 w-6" />
              </span>
              <h1 className="text-xl font-extrabold text-base-content">Please log in to continue your payment</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
                This payment session is tied to your Bechedaw account. Log in with the buyer account that started the
                checkout to view and complete it.
              </p>
              <Link href={loginHref} className="btn-brand mt-6 !px-6">
                Log in to pay <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : error ? (
            <div className="soft-card p-8 text-center" role="alert">
              <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                <CircleAlert className="h-6 w-6" />
              </span>
              <h1 className="text-xl font-extrabold text-base-content">
                {error.status === 404 ? "Mock payments are not available" : error.status === 403 ? "This payment session belongs to another account" : "We couldn't load this payment session"}
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
                {error.status === 404
                  ? "The server has disabled the mock gateway (it is only available in local development). Use the regular checkout with the live payment gateway instead."
                  : error.message || "Please go back to your orders and start checkout again."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Link href="/dashboard/user/orders" className="btn-brand">
                  Go to my orders
                </Link>
                <Link href="/listings" className="btn-outline-brand">
                  Browse listings
                </Link>
              </div>
            </div>
          ) : session ? (
            <GatewayBody
              session={session}
              transactionId={transactionId}
              method={method}
              setMethod={setMethod}
              busy={busy}
              actionError={actionError}
              justPaid={justPaid}
              onPay={confirmPayment}
              onCancel={cancelPayment}
            />
          ) : null}
        </div>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-base-content/45">
          In production this page is replaced by SSLCommerz. The mock gateway is only enabled on the server during local
          development and test runs — payment success is still recorded and verified by the backend.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------ Paid / failed ------------------------------ */

function GatewayBody({ session, transactionId, method, setMethod, busy, actionError, justPaid, onPay, onCancel }) {
  const { order, status } = session;
  const snapshot = order.listingSnapshot || {};
  const address = order.shippingAddress || {};
  const orderHref = `/dashboard/user/orders/${order.id}`;

  if (status === "paid") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="overflow-hidden rounded-3xl border border-emerald-200 bg-base-100 shadow-[0_18px_50px_rgba(22,48,43,0.1)]"
      >
        <div className="bg-gradient-to-br from-emerald-600 to-brand-700 px-6 py-8 text-center text-white sm:px-10">
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
            className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10"
          >
            <CheckCircle2 className="h-9 w-9" />
          </motion.span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">
            {justPaid ? "Payment verified — order confirmed!" : "This order is already paid"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/80">
            {justPaid
              ? "The server confirmed your payment and notified the seller. They'll ship your item soon."
              : "No need to pay again — this transaction has already been verified on our server."}
          </p>
          <p className="mt-4 text-3xl font-extrabold tracking-tight">{formatBDT(session.amount)}</p>
          <p className="mt-1 text-xs font-semibold text-white/65">
            {session.paidAt ? `Paid on ${formatDateTime(session.paidAt)}` : "Payment verified"}
          </p>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <div className="flex items-center gap-4 rounded-2xl border border-base-200 bg-base-200/35 p-3.5">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand-200">
              <SmartImage src={imageUrl(snapshot.image)} alt={snapshot.title || "Listing"} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-base-content">{snapshot.title || "Bechedaw order"}</p>
              <p className="mt-0.5 text-xs text-base-content/55">
                Order #{shortId(order.id)} · {snapshot.location || "Bangladesh"}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-base-200 p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                <ReceiptText className="h-3.5 w-3.5" /> Transaction ID
              </dt>
              <dd className="mt-1.5 break-all font-mono text-sm font-bold text-base-content">{session.transactionId || transactionId}</dd>
            </div>
            <div className="rounded-2xl border border-base-200 p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                <ShieldCheck className="h-3.5 w-3.5" /> Payment status
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-bold text-base-content">
                <StatusBadge status="paid" /> via {session.method === "mock" ? "Sandbox gateway" : session.method}
              </dd>
            </div>
            <div className="rounded-2xl border border-base-200 p-4 sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                <MapPin className="h-3.5 w-3.5" /> Delivery to
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-base-content/75">
                <span className="font-bold text-base-content">{address.fullName}</span>
                {address.phone ? ` · ${address.phone}` : ""}
                <br />
                {[address.address, address.city, address.postcode].filter(Boolean).join(", ")}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link href={orderHref} className="btn-brand flex-1 !py-3.5 text-base">
              View order &amp; track delivery <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/dashboard/user/orders" className="btn-outline-brand !py-3.5">
              All my orders
            </Link>
          </div>
          <p className="text-center text-xs text-base-content/50">
            Item not as described? Open the order to contact the seller or ask Bechedaw support for a refund.
          </p>
        </div>
      </motion.div>
    );
  }

  if (status === "failed") {
    return (
      <div className="overflow-hidden rounded-3xl border border-rose-200 bg-base-100 shadow-[0_18px_50px_rgba(22,48,43,0.08)]">
        <div className="bg-gradient-to-br from-rose-600 to-coral-500 px-6 py-7 text-center text-white sm:px-10">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
            <XCircle className="h-8 w-8" />
          </span>
          <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight">Payment not completed</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/80">
            This payment session was cancelled or has expired. You haven&apos;t been charged and your order is still
            waiting for payment.
          </p>
        </div>
        <div className="space-y-4 p-6 text-center sm:p-8">
          <p className="text-sm text-base-content/65">
            Order <span className="font-extrabold text-base-content">#{shortId(order.id)}</span> for{" "}
            <span className="font-extrabold text-base-content">{snapshot.title || "your item"}</span> is still pending.
            You can safely restart checkout from the order page — each attempt gets a new transaction ID.
          </p>
          <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link href={orderHref} className="btn-brand !py-3">
              Back to order to retry payment <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/dashboard/user/orders" className="btn-outline-brand !py-3">
              My orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------- Pending -------------------------------- */

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-[0_18px_50px_rgba(22,48,43,0.1)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-200 bg-base-200/35 px-6 py-4 sm:px-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-base-content/45">Amount due</p>
          <p className="text-[2rem] font-extrabold leading-tight tracking-tight text-brand-900">{formatBDT(session.amount)}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-base-content/45">Transaction</p>
          <p className="mt-1 break-all font-mono text-xs font-bold text-base-content/75">{session.transactionId || transactionId}</p>
        </div>
      </div>

      <div className="space-y-6 p-6 sm:p-8">
        {/* Order summary */}
        <div className="flex flex-col gap-3 rounded-2xl border border-base-200 bg-base-200/25 p-4 sm:flex-row sm:items-center">
          <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-sand-200 sm:h-16 sm:w-20">
            <SmartImage src={imageUrl(snapshot.image)} alt={snapshot.title || "Listing"} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-base-content">{snapshot.title || "Bechedaw order"}</p>
            <p className="mt-0.5 text-xs text-base-content/55">
              Order #{shortId(order.id)} · Sold by a verified Bechedaw seller
            </p>
            <p className="mt-1 text-xs text-base-content/50">
              Deliver to: <span className="font-semibold text-base-content/70">{address.fullName}</span>,{" "}
              {[address.address, address.city].filter(Boolean).join(", ")}
            </p>
          </div>
          <p className="shrink-0 text-base font-extrabold text-brand-900">{formatBDT(order.amount)}</p>
        </div>

        {/* Fake methods (visual only) */}
        <div>
          <p className="field-label">Choose how you&apos;d like to pay</p>
          <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-3 gap-2.5">
            {METHODS.map((item) => {
              const selected = method === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setMethod(item.id)}
                  disabled={Boolean(busy)}
                  className={`rounded-2xl border-2 px-3 py-3 text-left transition disabled:opacity-60 ${
                    selected ? "border-brand-700 bg-brand-50" : "border-base-300 bg-base-100 hover:border-brand-600/40"
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${selected ? "text-brand-700" : "text-base-content/45"}`} />
                  <span className="mt-1.5 block text-sm font-extrabold text-base-content">{item.label}</span>
                  <span className="block text-[10px] font-medium text-base-content/50">{item.hint}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-base-content/45">
            In the sandbox any option simulates a successful payment. No wallet or card is charged.
          </p>
        </div>

        {actionError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
            {actionError}
          </p>
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button type="button" onClick={onPay} disabled={Boolean(busy)} className="btn-brand flex-1 !py-3.5 text-base">
            {busy === "pay" ? <Spinner /> : <Lock className="h-4 w-4" />}
            {busy === "pay" ? "Verifying payment on server…" : `Pay ${formatBDT(session.amount)} securely`}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={Boolean(busy)}
            className="rounded-xl border border-base-300 bg-base-100 px-5 py-3.5 text-sm font-bold text-base-content/70 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
          >
            {busy === "cancel" ? "Cancelling…" : "Cancel payment"}
          </button>
        </div>

        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-base-content/50">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>
            By paying you confirm the order. Bechedaw verifies the transaction with the gateway, records a payment
            receipt and marks the order as paid. If the session is submitted twice, only one payment is recorded.
          </span>
        </p>
      </div>
    </motion.div>
  );
}
