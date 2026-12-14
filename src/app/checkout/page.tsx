import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { getProfile, getSession, isSupabaseConfigured } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Checkout" };
export const instant = false;

export default async function CheckoutPage() {
  if (!isSupabaseConfigured()) redirect("/login?next=/checkout&error=Supabase+is+not+configured");
  const [user, profile] = await Promise.all([getSession(), getProfile()]);
  if (!user) redirect("/login?next=/checkout");
  if (!user.email_confirmed_at) redirect("/account/profile?error=Please+verify+your+email+before+checkout");

  const supabase = await createClient();
  const { data: addresses } = await supabase
    .from("addresses")
    .select("id,label,full_name,phone,address,state,city,is_default")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false });

  return (
    <main className="flex-1 bg-[#f7f5f0] py-12 sm:py-16">
      <div className="container-shell">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Secure checkout</p>
        <h1 className="mt-2 font-display text-5xl">Checkout</h1>
        <div className="mt-8">
          <CheckoutForm
            profile={{ full_name: profile?.full_name ?? "", phone: profile?.phone ?? null }}
            addresses={addresses ?? []}
          />
        </div>
      </div>
    </main>
  );
}
