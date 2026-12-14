import type { Metadata } from "next";
import { saveAddress } from "@/app/actions/account";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Addresses" };
export const instant = false;

export default async function AddressesPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const [user, params] = await Promise.all([getSession(), searchParams]);
  const supabase = await createClient();
  const { data: addresses } = await supabase
    .from("addresses")
    .select("id,label,full_name,phone,address,state,city,is_default")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      {(params.error || params.success) && (
        <p className={`lg:col-span-2 border px-4 py-3 text-sm ${params.error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {params.error ?? params.success}
        </p>
      )}
      <div className="border border-line bg-white p-6">
        <h2 className="font-display text-3xl">Saved addresses</h2>
        {!addresses?.length ? (
          <p className="mt-5 text-sm text-muted">No delivery addresses saved.</p>
        ) : (
          <div className="mt-5 space-y-3">
            {addresses.map((address) => (
              <div key={address.id} className="border border-line p-4">
                <div className="flex justify-between gap-3">
                  <p className="text-sm font-bold">{address.label}</p>
                  {address.is_default && <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gold">Default</p>}
                </div>
                <p className="mt-2 text-sm leading-6 text-muted">{address.full_name}<br />{address.address}<br />{address.city}, {address.state}<br />{address.phone}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <form action={saveAddress} className="border border-line bg-white p-6">
        <h2 className="font-display text-3xl">Add address</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <input name="label" defaultValue="Home" aria-label="Address label" className="h-12 border border-line px-4" />
          <input name="fullName" required placeholder="Full name" aria-label="Full name" className="h-12 border border-line px-4" />
          <input name="phone" required placeholder="Phone number" aria-label="Phone number" className="h-12 border border-line px-4" />
          <input name="city" required placeholder="City" aria-label="City" className="h-12 border border-line px-4" />
          <input name="state" required placeholder="State" aria-label="State" className="h-12 border border-line px-4" />
          <label className="flex items-center gap-2 text-sm"><input name="isDefault" type="checkbox" /> Set as default</label>
          <textarea name="address" required placeholder="Delivery address" aria-label="Delivery address" className="min-h-24 border border-line px-4 py-3 sm:col-span-2" />
        </div>
        <button type="submit" className="gold-button mt-5 w-full">Save address</button>
      </form>
    </div>
  );
}
