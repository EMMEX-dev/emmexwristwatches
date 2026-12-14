import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  MapPin,
  PackageCheck,
  Truck,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatKobo } from "@/lib/money";
import { OrderRealtime } from "@/components/order-realtime";
import { ReorderButton } from "@/components/reorder-button";

export const metadata: Metadata = { title: "Order Details" };
export const instant = false;

export default async function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, getSession()]);
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("*,order_items(*),order_status_history(*)")
    .eq("id", id)
    .eq("user_id", user?.id)
    .maybeSingle();
  if (!order) notFound();
  const address = order.delivery_address as Record<string, string>;
  const items = order.order_items as Array<{
    id: string;
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
  }>;
  const isPaid = order.payment_status === "paid";
  const isPaymentFailed = ["failed", "abandoned"].includes(order.payment_status);
  const paymentStatusStyle = isPaid
    ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-200"
    : isPaymentFailed
      ? "border-red-300/30 bg-red-400/10 text-red-200"
      : "border-amber-300/30 bg-amber-300/10 text-amber-200";
  const paymentBadgeStyle = isPaid
    ? "bg-emerald-50 text-emerald-800"
    : isPaymentFailed
      ? "bg-red-50 text-red-800"
      : "bg-amber-50 text-amber-800";

  return (
    <div className="space-y-5">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted transition-colors hover:text-gold-dark"
      >
        <ArrowLeft size={15} />
        Back to my orders
      </Link>

      <section className="relative overflow-hidden bg-[#111111] px-5 py-7 text-white shadow-[0_16px_40px_rgba(17,17,17,0.12)] sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-gold/20" />
        <div className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border border-gold/30" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">
            Order details
          </p>
          <h1 className="mt-3 break-all font-mono text-lg font-semibold tracking-wide sm:text-xl">
            #{order.order_number}
          </h1>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] ${paymentStatusStyle}`}
        >
          {isPaid ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />}
          {isPaid ? "Payment confirmed" : `Payment ${order.payment_status}`}
        </span>
        </div>
      </section>

      <section className="border border-line bg-white p-5 shadow-[0_8px_24px_rgba(17,17,17,0.04)] sm:p-7">
        <div className="mb-7 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center bg-[#f7f5f0] text-gold">
          <PackageCheck size={19} strokeWidth={1.6} />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
            Delivery progress
          </p>
          <h2 className="mt-1 font-display text-2xl">Track your order</h2>
        </div>
        </div>
        <OrderRealtime
        orderId={order.id}
        initialStatus={order.delivery_status}
        createdAt={order.created_at}
        updatedAt={order.updated_at}
        showLastUpdated={false}
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="border border-line bg-white p-5 shadow-[0_8px_24px_rgba(17,17,17,0.04)] sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
              In this order
            </p>
            <h2 className="mt-1 font-display text-2xl">Your items</h2>
            </div>
          <span className="text-xs text-muted">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
          </div>

        <div className="divide-y divide-line">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f7f5f0] text-muted">
                <PackageCheck size={20} strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg leading-snug">{item.product_name}</h3>
                <p className="mt-1 text-xs text-muted">Quantity: {item.quantity}</p>
              </div>
              <p className="shrink-0 text-sm font-bold">
                {formatKobo(item.unit_price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-line pt-5">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Subtotal</span>
              <span>{formatKobo(order.subtotal)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Delivery</span>
              <span>{formatKobo(order.delivery_fee)}</span>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-4">
              <span className="font-bold">Total</span>
              <span className="font-display text-2xl font-bold">
                {formatKobo(order.total)}
              </span>
            </div>
          </div>
        </div>
        {items.length > 0 && (
          <div className="mt-6">
            <ReorderButton items={items} />
          </div>
        )}
        </section>

        <div className="space-y-5">
        <section className="border border-line bg-white p-5 shadow-[0_8px_24px_rgba(17,17,17,0.04)] sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center bg-[#f7f5f0] text-gold">
              <MapPin size={19} strokeWidth={1.6} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                Delivery
              </p>
              <h2 className="mt-1 font-display text-2xl">Ship to</h2>
            </div>
          </div>
          <div className="mt-5 border-l-2 border-gold pl-4 text-sm leading-6">
            <p className="font-bold text-[#111111]">{address.full_name}</p>
            <p className="mt-1 text-muted">
              {address.address}
              <br />
              {address.city}, {address.state}
            </p>
            <p className="mt-2 text-muted">{address.phone}</p>
          </div>
          {(order.tracking_number ||
            order.courier_name ||
            order.estimated_delivery_at ||
            order.delivery_notes) && (
            <div className="mt-5 space-y-3 border-t border-line pt-5 text-xs">
              {order.tracking_number && (
                <p className="flex items-center gap-2">
                  <Truck size={15} className="text-gold" />
                  <span className="text-muted">Tracking</span>
                  <strong className="ml-auto text-right">{order.tracking_number}</strong>
                </p>
              )}
              {order.courier_name && (
                <p className="flex justify-between gap-3">
                  <span className="text-muted">Courier</span>
                  <strong className="text-right">{order.courier_name}</strong>
                </p>
              )}
              {order.estimated_delivery_at && (
                <p className="flex justify-between gap-3">
                  <span className="text-muted">Estimated delivery</span>
                  <strong className="text-right">
                    {new Date(order.estimated_delivery_at).toLocaleDateString("en-NG")}
                  </strong>
                </p>
              )}
              {order.delivery_notes && (
                <p className="border-t border-line pt-3 leading-5 text-muted">
                  {order.delivery_notes}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="border border-line bg-white p-5 shadow-[0_8px_24px_rgba(17,17,17,0.04)] sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center bg-[#f7f5f0] text-gold">
              <CreditCard size={19} strokeWidth={1.6} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                Payment
              </p>
              <h2 className="mt-1 font-display text-2xl">Order total</h2>
            </div>
          </div>
          <p className="mt-6 font-display text-4xl">{formatKobo(order.total)}</p>
          <span
            className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] ${paymentBadgeStyle}`}
          >
            {isPaid ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />}
            {isPaid ? "Paid" : order.payment_status}
          </span>
          {order.payment_reference && (
            <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
              Payment reference
              <span className="mt-1 block break-all font-mono text-[#111111]">
                {order.payment_reference}
              </span>
            </p>
          )}
        </section>
        </div>
      </div>
    </div>
  );
}
