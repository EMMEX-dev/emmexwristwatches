import type { Metadata } from "next";
import { AdminProductForm } from "@/components/admin-product-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "New Product" };
export const instant = false;

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [supabase, params] = await Promise.all([createClient(), searchParams]);
  const { data } = await supabase.from("categories").select("id,name").order("name");
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Inventory</p>
      <h1 className="mt-2 font-display text-4xl">New product</h1>
      {params.error && <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
      <AdminProductForm categories={data ?? []} />
    </div>
  );
}
