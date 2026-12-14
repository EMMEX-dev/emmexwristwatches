import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin Customers" };

export default async function AdminCustomersPage() {
  const supabase = await createClient();
  const { data: customers } = await supabase
    .from("profiles")
    .select("id,full_name,phone,email_verified,created_at")
    .eq("role", "customer")
    .order("created_at", { ascending: false });
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Customer management</p>
      <h1 className="mt-2 font-display text-4xl">Customers</h1>
      <div className="mt-7 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-line text-[10px] uppercase tracking-[0.12em] text-muted">
            <tr><th className="p-4">Customer</th><th className="p-4">Phone</th><th className="p-4">Verified</th><th className="p-4">Joined</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers?.map((customer) => (
              <tr key={customer.id}><td className="p-4 font-bold">{customer.full_name || "Customer"}</td><td className="p-4">{customer.phone || "—"}</td><td className="p-4">{customer.email_verified ? "Yes" : "No"}</td><td className="p-4 text-muted">{new Date(customer.created_at).toLocaleDateString("en-NG")}</td></tr>
            ))}
          </tbody>
        </table>
        {!customers?.length && <p className="p-8 text-center text-sm text-muted">No customers registered.</p>}
      </div>
    </div>
  );
}
