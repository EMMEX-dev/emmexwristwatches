import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

type PaystackVerification = {
  status?: boolean;
  message?: string;
  data?: {
    amount?: number;
    status?: string;
    metadata?: { order_id?: string };
  };
};

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const reference =
    body && typeof body.reference === "string" ? body.reference.trim() : "";
  if (!reference || reference.length > 100) {
    return NextResponse.json({ error: "Invalid payment reference" }, { status: 400 });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ error: "Paystack is not configured" }, { status: 503 });
  }

  const admin = createAdminClient();
  const { data: payment, error: paymentError } = await admin
    .from("payments")
    .select("order_id,status")
    .eq("paystack_reference", reference)
    .maybeSingle();

  if (paymentError) {
    return NextResponse.json({ error: "Unable to check payment record" }, { status: 500 });
  }
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  if (payment.status === "success") {
    return NextResponse.json({
      status: "confirmed",
      orderUrl: `/account/orders/${payment.order_id}?success=Payment+confirmed`,
    });
  }
  if (payment.status === "failed" || payment.status === "abandoned") {
    return NextResponse.json({ status: "failed" });
  }

  let verification: Response;
  try {
    verification = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );
  } catch {
    return NextResponse.json(
      {
        status: "pending",
        message: "Paystack is taking longer than usual to respond. We are still checking.",
      },
      { status: 202 },
    );
  }

  const result = (await verification.json()) as PaystackVerification;
  if (!verification.ok || !result.status) {
    return NextResponse.json(
      { status: "error", error: result.message ?? "Unable to verify payment with Paystack" },
      { status: 502 },
    );
  }

  if (result.data?.status === "failed" || result.data?.status === "abandoned") {
    return NextResponse.json({ status: "failed" });
  }
  if (result.data?.status !== "success") {
    return NextResponse.json(
      { status: "pending", message: "Waiting for Paystack to confirm the transaction." },
      { status: 202 },
    );
  }

  const orderId = result.data.metadata?.order_id;
  if (
    !orderId ||
    orderId !== payment.order_id ||
    !Number.isInteger(result.data.amount)
  ) {
    return NextResponse.json({ error: "Payment details could not be matched to the order" }, { status: 409 });
  }

  const { data: confirmed, error: confirmationError } = await admin.rpc(
    "confirm_order_payment",
    {
      p_order_id: orderId,
      p_reference: reference,
      p_amount: result.data.amount,
      p_payload: result.data,
    },
  );
  if (confirmationError) {
    return NextResponse.json({ error: "Unable to update the order payment" }, { status: 500 });
  }
  if (!confirmed) {
    return NextResponse.json(
      { error: "Payment was received but could not be matched to the order total or stock" },
      { status: 409 },
    );
  }

  return NextResponse.json({
    status: "confirmed",
    orderUrl: `/account/orders/${orderId}?success=Payment+confirmed`,
  });
}
