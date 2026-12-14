import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile, getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const [profile, user] = await Promise.all([getProfile(), getSession()]);
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id,payment_status,delivery_status,total,created_at")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <div className="border border-line bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Profile</p>
        <p className="mt-3 font-display text-2xl">{profile?.full_name || "Customer"}</p>
        <Link href="/account/profile" className="mt-4 inline-block text-xs font-bold uppercase tracking-[0.12em] text-gold">Edit profile</Link>
      </div>
      <div className="border border-line bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Orders</p>
        <p className="mt-3 font-display text-4xl">{orders?.length ?? 0}</p>
        <Link href="/account/orders" className="mt-4 inline-block text-xs font-bold uppercase tracking-[0.12em] text-gold">View history</Link>
      </div>
      <div className="border border-line bg-white p-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">Email</p>
        <p className="mt-3 break-all text-sm">{user?.email}</p>
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-emerald-700">Verified</p>
      </div>
      <div className="border border-line bg-white p-6 sm:col-span-3">
        <h2 className="font-display text-3xl">Recent orders</h2>
        {!orders?.length ? (
          <p className="mt-5 text-sm text-muted">You have not placed any orders yet.</p>
        ) : (
          <div className="mt-5 divide-y divide-line">
            {orders.map((order) => (
              <Link key={order.id} href={`/account/orders/${order.id}`} className="flex items-center justify-between gap-4 py-4 text-sm">
                <span>{new Date(order.created_at).toLocaleDateString("en-NG")}</span>
                <span className="capitalize text-muted">{order.delivery_status.replaceAll("_", " ")}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
