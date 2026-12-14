import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin Overview" };

export default async function AdminPage() {
  const supabase = await createClient();
  const [products, orders, customers, lowStock, recent] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id,total,payment_status", { count: "exact" }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    supabase.from("products").select("id,name,stock_quantity").gt("stock_quantity", 0).lte("stock_quantity", 5).eq("is_active", true).limit(5),
    supabase.from("orders").select("id,order_number,total,payment_status,delivery_status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const paidOrders = orders.data?.filter((order) => order.payment_status === "paid") ?? [];
  const revenue = paidOrders.reduce((sum, order) => sum + Number(order.total), 0);

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Dashboard</p>
      <h1 className="mt-2 font-display text-4xl">Store overview</h1>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Products", products.count ?? 0],
          ["Orders", orders.count ?? 0],
          ["Customers", customers.count ?? 0],
          ["Verified revenue", new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(revenue / 100)],
        ].map(([label, value]) => (
          <div key={String(label)} className="border border-line bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">{label}</p>
            <p className="mt-3 font-display text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Recent orders</h2>
          {!recent.data?.length ? <p className="mt-5 text-sm text-muted">No recent orders.</p> : (
            <div className="mt-5 divide-y divide-line">
              {recent.data.map((order) => (
                <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex justify-between gap-4 py-4 text-sm">
                  <span>{order.order_number}</span><span className="capitalize text-muted">{order.delivery_status.replaceAll("_", " ")}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Low stock</h2>
          {!lowStock.data?.length ? <p className="mt-5 text-sm text-muted">No low-stock products.</p> : (
            <div className="mt-5 divide-y divide-line">
              {lowStock.data.map((product) => (
                <div key={product.id} className="flex justify-between py-4 text-sm">
                  <span>{product.name}</span><span className="font-bold text-red-700">{product.stock_quantity} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
