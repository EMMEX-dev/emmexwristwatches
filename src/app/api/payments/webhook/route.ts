import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { queueNotification } from "@/lib/notifications";

export async function POST(request: NextRequest) {
  const webhookSecret =
    process.env.PAYSTACK_WEBHOOK_SECRET ?? process.env.PAYSTACK_SECRET_KEY;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature") ?? "";
  const expected = createHmac("sha512", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    data?: {
      reference?: string;
      amount?: number;
      status?: string;
      metadata?: { order_id?: string };
    };
  };
  const data = event.data;
  if (!data?.reference) {
    return NextResponse.json({ received: true });
  }

  const orderId = data.metadata?.order_id;
  if (!orderId) {
    return NextResponse.json({ received: true });
  }

  const admin = createAdminClient();
  if (event.event === "charge.success" && data.status === "success") {
    const { data: confirmed } = await admin.rpc("confirm_order_payment", {
      p_order_id: orderId,
      p_reference: data.reference,
      p_amount: data.amount,
      p_payload: event,
    });
    if (confirmed) {
      const { data: order } = await admin
        .from("orders")
        .select("user_id")
        .eq("id", orderId)
        .maybeSingle();
      if (order?.user_id) {
        await queueNotification({
          userId: order.user_id,
          orderId,
          event: "payment_success",
          payload: { reference: data.reference },
        }).catch(() => undefined);
      }
    }
  } else if (event.event?.startsWith("charge")) {
    await admin.rpc("record_failed_payment", {
      p_order_id: orderId,
      p_reference: data.reference,
      p_status: data.status === "failed" ? "failed" : "abandoned",
      p_payload: event,
    });
  }

  return NextResponse.json({ received: true });
}
