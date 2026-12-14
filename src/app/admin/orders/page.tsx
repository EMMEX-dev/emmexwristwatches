import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin Orders" };

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id,user_id,order_number,total,payment_status,delivery_status,created_at")
    .order("created_at", { ascending: false });
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Fulfilment</p>
      <h1 className="mt-2 font-display text-4xl">Orders</h1>
      <div className="mt-7 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-[10px] uppercase tracking-[0.12em] text-muted">
            <tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Total</th><th className="p-4">Payment</th><th className="p-4">Delivery</th><th className="p-4">Date</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders?.map((order) => (
              <tr key={order.id} className="hover:bg-[#faf9f6]">
                <td className="p-4"><Link href={`/admin/orders/${order.id}`} className="font-bold text-gold">{order.order_number}</Link></td>
                <td className="p-4">Registered customer</td>
                <td className="p-4">{new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(order.total / 100)}</td>
                <td className="p-4 capitalize">{order.payment_status}</td>
                <td className="p-4 capitalize">{order.delivery_status.replaceAll("_", " ")}</td>
                <td className="p-4 text-muted">{new Date(order.created_at).toLocaleDateString("en-NG")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders?.length && <p className="p-8 text-center text-sm text-muted">No orders received.</p>}
      </div>
    </div>
  );
}
