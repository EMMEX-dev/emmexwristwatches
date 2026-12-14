import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }

  const requested = body.items as Array<{ productId: string; quantity: number }>;
  if (requested.length > 50) {
    return NextResponse.json({ error: "Too many products" }, { status: 400 });
  }

  const supabase = await createClient();
  const ids = requested.map((item) => item.productId);
  const { data: products, error } = await supabase
    .from("products")
    .select("id,name,slug,images,selling_price,original_price,stock_quantity,is_active")
    .in("id", ids);
  if (error) return NextResponse.json({ error: "Unable to validate your cart" }, { status: 500 });

  const validated = [];
  for (const requestItem of requested) {
    if (!Number.isInteger(requestItem.quantity) || requestItem.quantity < 1) {
      return NextResponse.json({ error: "Invalid cart quantity" }, { status: 400 });
    }
    const product = products?.find((entry) => entry.id === requestItem.productId);
    if (!product || !product.is_active) {
      return NextResponse.json({ error: "A product is no longer available" }, { status: 409 });
    }
    if (requestItem.quantity > product.stock_quantity) {
      return NextResponse.json(
        { error: `${product.name} has only ${product.stock_quantity} available` },
        { status: 409 },
      );
    }
    validated.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images?.[0] ?? null,
      unitPrice: product.selling_price,
      originalPrice: product.original_price,
      stockQuantity: product.stock_quantity,
      quantity: requestItem.quantity,
    });
  }

  const subtotal = validated.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const deliveryFee = Math.max(
    0,
    Number(process.env.DELIVERY_FEE_KOBO ?? 250000),
  );
  return NextResponse.json({
    items: validated,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  });
}
