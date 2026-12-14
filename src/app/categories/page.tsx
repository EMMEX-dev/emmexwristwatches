import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { getCategories, isSupabaseConfigured } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await getCategories();
  const fallbackCategories = ["Classic", "Modern", "Sport", "Dress", "Limited Edition", "Gift Sets"];
  const categoryItems = categories.length > 0
    ? categories.map((category) => ({ name: category.name, slug: category.slug }))
    : !isSupabaseConfigured()
      ? fallbackCategories.map((name) => ({ name, slug: name }))
      : [];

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
        <div className="container-shell relative grid gap-8 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(240px,0.7fr)] lg:items-end lg:py-20">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#e0c780]">
              Browse by style
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.05] sm:text-6xl">
              Find your style.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#d0ddd5]">
              Explore distinctive collections, from everyday classics to
              statement pieces for every occasion.
            </p>
          </div>
          <div className="max-w-sm border-l border-[#e0c780]/60 pl-5 lg:justify-self-end">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e0c780]">
              The Emmex collection
            </p>
            <p className="mt-3 font-display text-2xl leading-snug text-white">
              Timeless pieces for every moment.
            </p>
          </div>
        </div>
      </section>
      <section className="container-shell py-9 sm:py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categoryItems.map((category, index) => (
            <Link
              key={category.name}
              href={`/shop?category=${encodeURIComponent(category.slug)}`}
              className="group relative min-h-[240px] overflow-hidden border border-[#d2ddd4] bg-[#e6ede7] p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#315c4b] hover:bg-[#dce8df] hover:shadow-[0_12px_30px_rgba(21,61,53,0.12)] sm:p-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-[#315c4b]/15 transition-transform duration-500 group-hover:scale-125"
              />
              <span className="relative flex h-full flex-col justify-between gap-10">
                <span className="flex items-start justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#315c4b]">
                    Collection {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#b8c5bb] text-[#153d35] transition-colors group-hover:border-[#153d35] group-hover:bg-[#153d35] group-hover:text-[#e0c780]">
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </span>
                </span>
                <span>
                  <span className="mb-4 block h-px w-9 bg-[#b89a5a] transition-all duration-300 group-hover:w-14" />
                  <span className="block font-display text-3xl text-[#17231d]">
                    {category.name}
                  </span>
                  <span className="mt-2 block text-sm text-muted">
                    Explore the {category.name.toLowerCase()} collection
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
