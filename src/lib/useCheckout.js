"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";

/**
 * Starts (or resumes) a server-side payment session for an order and sends the buyer
 * to the right gateway: the local mock gateway in development, SSLCommerz when enabled.
 */
export function useCheckout() {
  const router = useRouter();
  const { authedApi } = useAuth();
  const [payingOrderId, setPayingOrderId] = useState(null);

  const pay = async (orderId) => {
    if (!orderId) return;
    setPayingOrderId(orderId);
    try {
      const payment = await authedApi("/payments/checkout", { method: "POST", body: { orderId } });
      if (payment.mode === "mock" && payment.transactionId) {
        router.push(`/checkout/mock/${payment.transactionId}`);
        return;
      }
      if (payment.gatewayUrl) {
        window.location.assign(payment.gatewayUrl);
        return;
      }
      throw new Error("The payment gateway did not return a checkout URL.");
    } catch (error) {
      toast.error(error?.message || "Could not start the payment. Please try again.");
      setPayingOrderId(null);
    }
  };

  return { pay, payingOrderId };
}
