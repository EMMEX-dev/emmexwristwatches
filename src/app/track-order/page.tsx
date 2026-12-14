import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isSupabaseConfigured } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { OrderRealtime } from "@/components/order-realtime";

export const metadata: Metadata = { title: "Track Order" };
export const instant = false;

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; error?: string }>;
}) {
  if (!isSupabaseConfigured()) redirect("/login?next=/track-order");
  const [user, params] = await Promise.all([getSession(), searchParams]);
  if (!user) redirect("/login?next=/track-order");

  const supabase = await createClient();
  let order = null;
  if (params.order) {
    const { data } = await supabase
      .from("orders")
      .select("*,order_items(*)")
      .eq("user_id", user.id)
      .ilike("order_number", params.order.trim())
      .maybeSingle();
    order = data;
  }

  return (
    <main className="flex-1 bg-[#f7f5f0] py-12 sm:py-16">
      <div className="container-shell max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Order tracking</p>
        <h1 className="mt-2 font-display text-5xl">Track your order</h1>
        {params.error && (
          <p className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {params.error}
          </p>
        )}
        <form action="/track-order" className="mt-8 flex max-w-xl">
          <label htmlFor="order" className="sr-only">Order number</label>
          <input
            id="order"
            name="order"
            required
            defaultValue={params.order ?? ""}
            placeholder="Enter order number"
            className="h-12 min-w-0 flex-1 border border-r-0 border-line bg-white px-4 outline-none focus:border-gold"
          />
          <button type="submit" className="gold-button px-5">Track</button>
        </form>

        {params.order && !order && (
          <div className="mt-8 border border-line bg-white p-8 text-center">
            <h2 className="font-display text-3xl">Order not found</h2>
            <p className="mt-3 text-sm text-muted">
              Check the order number and ensure it belongs to your account.
            </p>
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6">
            <div className="border border-line bg-white p-6">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="text-xs text-muted">Order number</p>
                  <h2 className="mt-1 font-display text-3xl">{order.order_number}</h2>
                </div>
                <p className="text-sm font-bold capitalize">
                  {order.delivery_status.replaceAll("_", " ")}
                </p>
              </div>
              <div className="mt-8">
                <OrderRealtime
                  orderId={order.id}
                  initialStatus={order.delivery_status}
                  createdAt={order.created_at}
                  updatedAt={order.updated_at}
                />
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="border border-line bg-white p-6">
                <h3 className="font-display text-2xl">Purchased items</h3>
                <div className="mt-4 divide-y divide-line">
                  {order.order_items.map((item: {
                    id: string;
                    product_name: string;
                    quantity: number;
                    unit_price: number;
                  }) => (
                    <div key={item.id} className="flex justify-between gap-3 py-4 text-sm">
                      <span>{item.product_name} × {item.quantity}</span>
                      <strong>
                        {new Intl.NumberFormat("en-NG", {
                          style: "currency",
                          currency: "NGN",
                          maximumFractionDigits: 0,
                        }).format(item.unit_price * item.quantity / 100)}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border border-line bg-white p-6">
                <h3 className="font-display text-2xl">Delivery details</h3>
                <p className="mt-4 text-sm leading-7 text-muted">
                  {(order.delivery_address as Record<string, string>).address}<br />
                  {(order.delivery_address as Record<string, string>).city},{" "}
                  {(order.delivery_address as Record<string, string>).state}
                </p>
                {order.courier_name && (
                  <p className="mt-3 text-sm">Courier: <strong>{order.courier_name}</strong></p>
                )}
                {order.tracking_number && (
                  <p className="mt-2 text-sm">Tracking: <strong>{order.tracking_number}</strong></p>
                )}
                {order.estimated_delivery_at && (
                  <p className="mt-2 text-sm">
                    Estimated:{" "}
                    <strong>{new Date(order.estimated_delivery_at).toLocaleDateString("en-NG")}</strong>
                  </p>
                )}
                {order.delivery_notes && (
                  <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
                    {order.delivery_notes}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
