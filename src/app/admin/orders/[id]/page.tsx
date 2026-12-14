import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { updateOrder } from "@/app/actions/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Order Details" };
export const instant = false;

export default async function AdminOrderDetailsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; success?: string }> }) {
  const [route, query, supabase] = await Promise.all([params, searchParams, createClient()]);
  const { data: order } = await supabase
    .from("orders")
    .select("*,order_items(*),order_status_history(*)")
    .eq("id", route.id)
    .maybeSingle();
  if (!order) notFound();
  const address = order.delivery_address as Record<string, string>;
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Order management</p>
      <h1 className="mt-2 font-display text-4xl">{order.order_number}</h1>
      {(query.error || query.success) && (
        <p className={`mt-6 border px-4 py-3 text-sm ${query.error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {query.error ?? query.success}
        </p>
      )}
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Items</h2>
            <div className="mt-4 divide-y divide-line">
              {order.order_items.map((item: { id: string; product_name: string; quantity: number; unit_price: number }) => (
                <div key={item.id} className="flex justify-between gap-4 py-4 text-sm"><span>{item.product_name} × {item.quantity}</span><strong>{new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(item.unit_price * item.quantity / 100)}</strong></div>
              ))}
            </div>
            <p className="mt-4 border-t border-line pt-4 text-right font-display text-2xl">
              {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(order.total / 100)}
            </p>
          </div>
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Delivery address</h2>
            <p className="mt-4 text-sm leading-7 text-muted">{address.full_name}<br />{address.address}<br />{address.city}, {address.state}<br />{address.phone}</p>
          </div>
        </div>
        <form action={updateOrder} className="border border-line bg-white p-6">
          <input type="hidden" name="id" value={order.id} />
          <h2 className="font-display text-2xl">Update fulfilment</h2>
          <div className="mt-5 grid gap-4">
            <div>
              <label htmlFor="paymentStatus" className="text-xs font-bold uppercase tracking-[0.12em]">Payment status</label>
              <select id="paymentStatus" name="paymentStatus" defaultValue={order.payment_status} className="mt-2 h-12 w-full border border-line bg-white px-4">
                {["pending", "paid", "failed", "abandoned", "refunded"].map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="deliveryStatus" className="text-xs font-bold uppercase tracking-[0.12em]">Delivery status</label>
              <select id="deliveryStatus" name="deliveryStatus" defaultValue={order.delivery_status} className="mt-2 h-12 w-full border border-line bg-white px-4">
                {["order_placed","payment_confirmed","processing","ready_for_dispatch","shipped","out_for_delivery","delivered","cancelled","payment_failed","delivery_failed"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input name="courierName" defaultValue={order.courier_name ?? ""} placeholder="Courier name" aria-label="Courier name" className="h-12 border border-line px-4" />
              <input name="trackingNumber" defaultValue={order.tracking_number ?? ""} placeholder="Tracking number" aria-label="Tracking number" className="h-12 border border-line px-4" />
            </div>
            <div>
              <label htmlFor="estimatedDelivery" className="text-xs font-bold uppercase tracking-[0.12em]">Estimated delivery</label>
              <input id="estimatedDelivery" name="estimatedDelivery" type="date" defaultValue={order.estimated_delivery_at ? order.estimated_delivery_at.slice(0, 10) : ""} className="mt-2 h-12 w-full border border-line px-4" />
            </div>
            <textarea name="deliveryNotes" defaultValue={order.delivery_notes ?? ""} placeholder="Delivery notes" aria-label="Delivery notes" className="min-h-28 border border-line px-4 py-3" />
            <button type="submit" className="gold-button w-full">Save order update</button>
          </div>
        </form>
      </div>
      {order.order_status_history.length > 0 && (
        <div className="mt-6 border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Status history</h2>
          <div className="mt-5 divide-y divide-line">
            {order.order_status_history
              .sort((a: { created_at: string }, b: { created_at: string }) =>
                b.created_at.localeCompare(a.created_at),
              )
              .map((history: { id: string; status: string; notes: string | null; created_at: string }) => (
                <div key={history.id} className="py-4">
                  <div className="flex flex-wrap justify-between gap-3">
                    <p className="text-sm font-bold capitalize">{history.status.replaceAll("_", " ")}</p>
                    <p className="text-xs text-muted">{new Date(history.created_at).toLocaleString("en-NG")}</p>
                  </div>
                  {history.notes && <p className="mt-2 text-sm text-muted">{history.notes}</p>}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
