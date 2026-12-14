import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type CheckoutItem = { productId: string; quantity: number };

export async function POST(request: NextRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ error: "Paystack is not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!auth.user.email_confirmed_at) {
    return NextResponse.json({ error: "Email verification required" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid checkout" }, { status: 400 });

  const cartItems = body.cartItems as CheckoutItem[] | undefined;
  const fullName = String(body.fullName ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const address = String(body.address ?? "").trim();
  const state = String(body.state ?? "").trim();
  const city = String(body.city ?? "").trim();
  const instructions = String(body.instructions ?? "").trim();
  if (
    !Array.isArray(cartItems) ||
    cartItems.length === 0 ||
    cartItems.length > 50 ||
    cartItems.some(
      (item) =>
        !item ||
        typeof item.productId !== "string" ||
        !item.productId ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1,
    ) ||
    !fullName ||
    !phone ||
    !address ||
    !state ||
    !city
  ) {
    return NextResponse.json({ error: "Complete all delivery fields" }, { status: 400 });
  }
  if (new Set(cartItems.map((item) => item.productId)).size !== cartItems.length) {
    return NextResponse.json({ error: "Cart contains duplicate products" }, { status: 400 });
  }

  const admin = createAdminClient();
  const ids = cartItems.map((item) => item.productId);
  const { data: products, error: productError } = await admin
    .from("products")
    .select("id,name,selling_price,stock_quantity,is_active")
    .in("id", ids);
  if (productError) {
    return NextResponse.json({ error: "Unable to validate cart" }, { status: 500 });
  }

  let subtotal = 0;
  const orderItems: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }> = [];
  for (const cartItem of cartItems) {
    const product = products?.find((entry) => entry.id === cartItem.productId);
    if (!product || !product.is_active) {
      return NextResponse.json({ error: "A product is no longer available" }, { status: 409 });
    }
    if (cartItem.quantity > product.stock_quantity) {
      return NextResponse.json(
        { error: `${product.name} has only ${product.stock_quantity} available` },
        { status: 409 },
      );
    }
    const lineTotal = product.selling_price * cartItem.quantity;
    subtotal += lineTotal;
    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      quantity: cartItem.quantity,
      unit_price: product.selling_price,
      line_total: lineTotal,
    });
  }

  const deliveryFee = Math.max(
    0,
    Number(process.env.DELIVERY_FEE_KOBO ?? 250000),
  );
  const total = subtotal + deliveryFee;
  const reference = `EMX-${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`;
  const suppliedIdempotencyKey =
    typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
  const idempotencyKey =
    suppliedIdempotencyKey.length > 0 && suppliedIdempotencyKey.length <= 100
      ? suppliedIdempotencyKey
      : `EMX-${crypto.randomUUID()}`;

  let orderId: string | null = null;
  const { data: existingOrder, error: existingOrderError } = await admin
      .from("orders")
      .select(
        "id,subtotal,delivery_fee,total,payment_status,order_items(product_id,quantity,unit_price,line_total)",
      )
      .eq("order_number", idempotencyKey)
      .eq("user_id", auth.user.id)
      .maybeSingle();
  if (existingOrderError) {
    return NextResponse.json({ error: "Unable to validate existing order" }, { status: 500 });
  }

  if (existingOrder) {
    if (existingOrder.payment_status === "paid") {
      return NextResponse.json({ error: "This order has already been paid" }, { status: 409 });
    }

    const expectedLines = orderItems
      .map(({ product_id, quantity, unit_price, line_total }) => ({
        product_id,
        quantity,
        unit_price,
        line_total,
      }))
      .sort((a, b) => a.product_id.localeCompare(b.product_id));
    const savedLines = existingOrder.order_items
      .map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        line_total: item.line_total,
      }))
      .sort((a, b) => String(a.product_id).localeCompare(String(b.product_id)));

    if (
      existingOrder.subtotal !== subtotal ||
      existingOrder.delivery_fee !== deliveryFee ||
      existingOrder.total !== total ||
      JSON.stringify(savedLines) !== JSON.stringify(expectedLines)
    ) {
      return NextResponse.json(
        { error: "This checkout has changed. Please refresh and try again." },
        { status: 409 },
      );
    }
    orderId = existingOrder.id;
  }

  if (!orderId) {
    const orderNumber = idempotencyKey;
    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: auth.user.id,
        delivery_address: {
          full_name: fullName,
          email: auth.user.email,
          phone,
          address,
          state,
          city,
          instructions,
        },
        subtotal,
        delivery_fee: deliveryFee,
        total,
        payment_status: "pending",
        delivery_status: "order_placed",
      })
      .select("id")
      .single();
    if (orderError || !order) {
      return NextResponse.json(
        { error: "Unable to create order" },
        { status: 500 },
      );
    }
    orderId = order.id;

    const { error: itemsError } = await admin.from("order_items").insert(
      orderItems.map((item) => ({ order_id: orderId, ...item })),
    );
    if (itemsError) {
      return NextResponse.json({ error: "Unable to create order items" }, { status: 500 });
    }
    await admin.from("order_status_history").insert({
      order_id: orderId,
      status: "order_placed",
      notes: "Order placed",
    });
  }

  const existingPayment = await admin
    .from("payments")
    .select("paystack_reference,status,amount")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingPayment.error) {
    return NextResponse.json({ error: "Unable to check existing payment" }, { status: 500 });
  }
  if (
    existingPayment.data?.status === "pending" &&
    existingPayment.data.amount !== total
  ) {
    return NextResponse.json(
      { error: "Existing payment amount does not match this order" },
      { status: 409 },
    );
  }
  const pendingPayment = existingPayment.data?.status === "pending"
    ? existingPayment.data
    : null;
  const reusePendingPayment = pendingPayment !== null;
  const paystackReference = pendingPayment?.paystack_reference ?? reference;
  if (!reusePendingPayment) {
    const { error: paymentError } = await admin.from("payments").insert({
      order_id: orderId,
      paystack_reference: paystackReference,
      amount: total,
      status: "pending",
    });
    if (paymentError) {
      return NextResponse.json({ error: "Unable to create payment record" }, { status: 500 });
    }
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  const paystackResponse = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: auth.user.email,
        amount: total,
        currency: "NGN",
        reference: paystackReference,
        callback_url: `${siteUrl}/payment/callback`,
        metadata: { order_id: orderId, user_id: auth.user.id },
      }),
      cache: "no-store",
    },
  );
  const paystackResult = await paystackResponse.json();
  if (!paystackResponse.ok || !paystackResult.status) {
    return NextResponse.json(
      { error: paystackResult.message || "Unable to initialize payment" },
      { status: 502 },
    );
  }

  return NextResponse.json({
    authorizationUrl: paystackResult.data.authorization_url,
    reference: paystackReference,
  });
}
