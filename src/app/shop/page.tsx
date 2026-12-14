import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getProducts, isSupabaseConfigured } from "@/lib/catalogue";
import { ProductCard } from "@/components/product-card";
import type { CatalogueFilters } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Shop" };
export const instant = false;

type ShopPageProps = {
  searchParams: Promise<CatalogueFilters>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const filters = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(filters),
  ]);

  return (
    <main className="flex-1 bg-[#f7f5f0]">
      <section className="relative isolate overflow-hidden bg-[#153d35] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-64 hidden h-[620px] w-[620px] rounded-full border border-white/10 lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-44 hidden h-[460px] w-[460px] rounded-full border border-white/10 lg:block"
        />
        <div className="container-shell relative grid gap-10 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(240px,0.7fr)] lg:items-end lg:py-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#e0c780]">
              The Emmex collection
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.05] sm:text-6xl">
              Shop watches
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#d0ddd5]">
              Discover timepieces selected for lasting style, from everyday
              classics to standout statements.
            </p>
            <form action="/shop" className="mt-7 flex max-w-xl">
              <label htmlFor="watch-search" className="sr-only">Search watches</label>
              <input
                id="watch-search"
                name="q"
                type="search"
                defaultValue={filters.q ?? ""}
                placeholder="Search the collection"
                className="h-12 min-w-0 flex-1 border border-white/20 bg-white px-4 text-sm text-[#111111] outline-none placeholder:text-muted focus:border-[#e0c780]"
              />
              <button
                type="submit"
                className="h-12 border border-[#e0c780] bg-[#e0c780] px-5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#17231d] transition-colors hover:bg-transparent hover:text-[#e0c780]"
              >
                Search
              </button>
            </form>
          </div>
          <div className="max-w-sm border-l border-[#e0c780]/60 pl-5 lg:justify-self-end">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e0c780]">
              Curated with intention
            </p>
            <p className="mt-3 font-display text-2xl leading-snug text-white">
              Find the one that feels like yours.
            </p>
          </div>
        </div>
      </section>
      <section className="container-shell grid gap-8 py-9 sm:py-12 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit border border-[#d2ddd4] bg-[#e8eee8] p-5 sm:p-6">
          <div className="mb-5 border-b border-[#cbd6cc] pb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#315c4b]">
              Make it yours
            </p>
            <h2 className="mt-2 font-display text-2xl text-[#17231d]">Refine your view</h2>
          </div>
          <form action="/shop" className="grid gap-5">
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            <div>
              <label htmlFor="category" className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#315c4b]">
                Category
              </label>
              <select
                id="category"
                name="category"
                defaultValue={filters.category ?? ""}
                className="mt-2 h-11 w-full border border-[#cbd6cc] bg-[#f7f5f0] px-3 text-sm text-[#17231d] outline-none focus:border-[#315c4b]"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>{category.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="min" className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#315c4b]">
                  Min ₦
                </label>
                <input
                  id="min"
                  name="min"
                  type="number"
                  min="0"
                  defaultValue={filters.min}
                  className="mt-2 h-11 w-full border border-[#cbd6cc] bg-[#f7f5f0] px-3 text-sm text-[#17231d] outline-none focus:border-[#315c4b]"
                />
              </div>
              <div>
                <label htmlFor="max" className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#315c4b]">
                  Max ₦
                </label>
                <input
                  id="max"
                  name="max"
                  type="number"
                  min="0"
                  defaultValue={filters.max}
                  className="mt-2 h-11 w-full border border-[#cbd6cc] bg-[#f7f5f0] px-3 text-sm text-[#17231d] outline-none focus:border-[#315c4b]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="sort" className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#315c4b]">
                Sort
              </label>
              <select
                id="sort"
                name="sort"
                defaultValue={filters.sort ?? "newest"}
                className="mt-2 h-11 w-full border border-[#cbd6cc] bg-[#f7f5f0] px-3 text-sm text-[#17231d] outline-none focus:border-[#315c4b]"
              >
                <option value="newest">Newest arrivals</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="featured">Featured</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center bg-[#153d35] px-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#204c42]"
            >
              Apply filters
            </button>
            <Link
              href="/shop"
              className="text-center text-[10px] font-bold uppercase tracking-[0.14em] text-[#315c4b] underline underline-offset-4"
            >
              Clear all filters
            </Link>
          </form>
        </aside>
        <div>
          {products.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant="collection"
                />
              ))}
            </div>
          ) : (
            <div className="border border-[#d2ddd4] bg-[#e8eee8] px-6 py-14 text-center">
              <h2 className="font-display text-3xl text-[#17231d]">
                {isSupabaseConfigured() ? "No watches match" : "The collection is being prepared"}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted">
                {isSupabaseConfigured()
                  ? "Try clearing a filter or changing your search."
                  : "Product inventory will appear here after Supabase catalogue configuration."}
              </p>
              <Link href={isSupabaseConfigured() ? "/shop" : "/"} className="gold-button mt-7">
                {isSupabaseConfigured() ? "View all watches" : "Return home"}
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
