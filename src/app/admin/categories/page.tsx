import type { Metadata } from "next";
import { createCategory } from "@/app/actions/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin Categories" };
export const instant = false;

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const [supabase, params] = await Promise.all([createClient(), searchParams]);
  const { data: categories } = await supabase.from("categories").select("id,name,slug").order("name");
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Catalogue</p>
      <h1 className="mt-2 font-display text-4xl">Categories</h1>
      {(params.error || params.success) && (
        <p className={`mt-6 border px-4 py-3 text-sm ${params.error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {params.error ?? params.success}
        </p>
      )}
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Category list</h2>
          <div className="mt-5 divide-y divide-line">
            {categories?.map((category) => <div key={category.id} className="flex justify-between gap-4 py-4 text-sm"><span className="font-bold">{category.name}</span><span className="text-muted">/{category.slug}</span></div>)}
            {!categories?.length && <p className="py-5 text-sm text-muted">No categories added.</p>}
          </div>
        </div>
        <form action={createCategory} className="h-fit border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Add category</h2>
          <label htmlFor="name" className="mt-5 block text-xs font-bold uppercase tracking-[0.12em]">Name</label>
          <input id="name" name="name" required className="mt-2 h-12 w-full border border-line px-4" />
          <button type="submit" className="gold-button mt-5 w-full">Create category</button>
        </form>
      </div>
    </div>
  );
}
