import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminProductForm } from "@/components/admin-product-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit Product" };
export const instant = false;

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const [route, query, supabase] = await Promise.all([params, searchParams, createClient()]);
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", route.id).maybeSingle(),
    supabase.from("categories").select("id,name").order("name"),
  ]);
  if (!product) notFound();
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Inventory</p>
      <h1 className="mt-2 font-display text-4xl">Edit product</h1>
      {query.error && <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{query.error}</p>}
      <AdminProductForm categories={categories ?? []} product={product} />
    </div>
  );
}
