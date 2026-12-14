import type { Metadata } from "next";
import Link from "next/link";
import { deleteProduct } from "@/app/actions/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin Products" };
export const instant = false;

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const [supabase, params] = await Promise.all([createClient(), searchParams]);
  const { data: products } = await supabase
    .from("products")
    .select("id,name,slug,selling_price,stock_quantity,is_active,category:categories(name)")
    .order("created_at", { ascending: false });
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Inventory</p><h1 className="mt-2 font-display text-4xl">Products</h1></div>
        <Link href="/admin/products/new" className="gold-button">Add product</Link>
      </div>
      {(params.error || params.success) && (
        <p className={`mt-6 border px-4 py-3 text-sm ${params.error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {params.error ?? params.success}
        </p>
      )}
      <div className="mt-7 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-[10px] uppercase tracking-[0.12em] text-muted">
            <tr><th className="p-4">Product</th><th className="p-4">Category</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4">Status</th><th className="p-4">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products?.map((product) => (
              <tr key={product.id}>
                <td className="p-4 font-bold">{product.name}</td>
                <td className="p-4 text-muted">{(product.category as { name?: string } | null)?.name ?? "Uncategorised"}</td>
                <td className="p-4">{new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(product.selling_price / 100)}</td>
                <td className="p-4">{product.stock_quantity}</td>
                <td className="p-4">{product.is_active ? "Active" : "Inactive"}</td>
                <td className="p-4">
                  <div className="flex gap-3">
                    <Link href={`/admin/products/${product.id}/edit`} className="text-xs font-bold uppercase text-gold">Edit</Link>
                    <form action={deleteProduct}>
                      <input type="hidden" name="id" value={product.id} />
                      <button type="submit" className="text-xs font-bold uppercase text-red-700">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!products?.length && <p className="p-8 text-center text-sm text-muted">No products added.</p>}
      </div>
    </div>
  );
}
