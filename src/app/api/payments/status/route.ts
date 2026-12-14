import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference");
  if (!reference || reference.length > 100) {
    return NextResponse.json({ error: "Invalid payment reference" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: payment, error } = await admin
    .from("payments")
    .select("order_id,status")
    .eq("paystack_reference", reference)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to check payment status" }, { status: 500 });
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
  return NextResponse.json({ status: "pending" });
}
