import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My Orders" };

export default async function OrdersPage() {
  const user = await getSession();
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id,order_number,total,payment_status,delivery_status,created_at")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });
  return (
    <div className="border border-line bg-white p-6">
      <h2 className="font-display text-3xl">Order history</h2>
      {!orders?.length ? (
        <p className="mt-5 text-sm text-muted">You have not placed any orders yet.</p>
      ) : (
        <div className="mt-5 divide-y divide-line">
          {orders.map((order) => (
            <Link key={order.id} href={`/account/orders/${order.id}`} className="grid gap-3 py-5 text-sm sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center">
              <div><p className="text-[10px] text-muted">Order</p><p className="mt-1 font-bold">{order.order_number}</p></div>
              <div><p className="text-[10px] text-muted">Payment</p><p className="mt-1 capitalize">{order.payment_status}</p></div>
              <div><p className="text-[10px] text-muted">Status</p><p className="mt-1 capitalize">{order.delivery_status.replaceAll("_", " ")}</p></div>
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-gold">View</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
