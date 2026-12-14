"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";

type ConfirmationResponse = {
  status?: "confirmed" | "pending" | "failed" | "error";
  orderUrl?: string;
  message?: string;
  error?: string;
};

export function PaymentConfirmation({ reference }: { reference: string | null }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "failed" | "error">(
    reference ? "checking" : "error",
  );
  const [message, setMessage] = useState(
    reference ? "Please keep this page open while we verify your payment." : "Payment reference is missing.",
  );

  useEffect(() => {
    const paymentReference = reference ?? "";
    if (!paymentReference) return;

    let active = true;
    let completed = false;
    let statusCheckInFlight = false;
    let verificationInFlight = false;
    let verificationAttempts = 0;

    function finish() {
      completed = true;
      window.clearInterval(statusTimer);
      window.clearInterval(verificationTimer);
    }

    function openOrder(orderUrl: string) {
      if (!active || completed) return;
      finish();
      router.replace(orderUrl);
    }

    function showFailure(nextStatus: "failed" | "error", nextMessage: string) {
      if (!active || completed) return;
      finish();
      setStatus(nextStatus);
      setMessage(nextMessage);
    }

    async function checkOrderStatus() {
      if (completed || statusCheckInFlight) return;
      statusCheckInFlight = true;
      try {
        const response = await fetch(
          `/api/payments/status?reference=${encodeURIComponent(paymentReference)}`,
          { cache: "no-store" },
        );
        const result = (await response.json()) as ConfirmationResponse;
        if (!active) return;
        if (result.status === "confirmed" && result.orderUrl) {
          openOrder(result.orderUrl);
        } else if (result.status === "failed") {
          showFailure("failed", "Paystack reported that this payment did not complete.");
        } else if (response.status === 400 || response.status === 404) {
          showFailure(
            "error",
            result.error ?? "We could not find this payment. Please contact support.",
          );
        } else if (!response.ok) {
          setMessage(result.error ?? "We are still checking your payment.");
        }
      } catch {
        if (active) setMessage("We are still checking your payment status.");
      } finally {
        statusCheckInFlight = false;
      }
    }

    async function verifyWithPaystack() {
      if (completed || verificationInFlight || verificationAttempts >= 3) return;
      verificationInFlight = true;
      verificationAttempts += 1;
      try {
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: paymentReference }),
          cache: "no-store",
        });
        const result = (await response.json()) as ConfirmationResponse;
        if (!active) return;
        if (result.status === "confirmed" && result.orderUrl) {
          openOrder(result.orderUrl);
        } else if (result.status === "failed") {
          showFailure("failed", "Paystack reported that this payment did not complete.");
        } else if (response.status === 400 || response.status === 404) {
          showFailure(
            "error",
            result.error ?? "We could not find this payment. Please contact support.",
          );
        } else if (response.status === 409) {
          showFailure(
            "error",
            result.error ?? "We could not match this payment to the order.",
          );
        } else if (result.status === "error" || !response.ok && response.status !== 202) {
          setMessage(result.error ?? "We are still checking your payment.");
        } else if (result.message) {
          setMessage(result.message);
        }
      } catch {
        if (active) setMessage("Paystack is taking longer than usual. We are still checking.");
      } finally {
        verificationInFlight = false;
      }
    }

    const statusTimer = window.setInterval(checkOrderStatus, 2500);
    const verificationTimer = window.setInterval(verifyWithPaystack, 12_000);
    void checkOrderStatus();
    void verifyWithPaystack();
    return () => {
      active = false;
      window.clearInterval(statusTimer);
      window.clearInterval(verificationTimer);
    };
  }, [reference, router]);

  return (
    <main className="flex flex-1 items-center bg-[#f7f5f0] py-16">
      <div className="container-shell max-w-xl">
        <section
          aria-live="polite"
          className="border border-line bg-white px-6 py-12 text-center shadow-[0_16px_50px_rgba(17,17,17,0.08)] sm:px-12"
        >
          {status === "checking" ? (
            <LoaderCircle
              aria-hidden="true"
              className="mx-auto animate-spin text-gold"
              size={38}
            />
          ) : status === "failed" ? (
            <CircleAlert aria-hidden="true" className="mx-auto text-red-600" size={38} />
          ) : status === "error" ? (
            <CircleAlert aria-hidden="true" className="mx-auto text-red-600" size={38} />
          ) : (
            <CheckCircle2 aria-hidden="true" className="mx-auto text-gold" size={38} />
          )}
          <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
            Emmex secure checkout
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl">
            {status === "checking"
              ? "Confirming your payment"
              : status === "failed"
                ? "Payment not completed"
                : "Payment confirmation"}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted">{message}</p>
          {status === "checking" && (
            <p className="mt-3 text-xs text-muted">
              Confirmation can take a little while. Please don’t pay again while we check.
            </p>
          )}
          <Link href="/account/orders" className="gold-button mt-8">
            View my orders
          </Link>
        </section>
      </div>
    </main>
  );
}
