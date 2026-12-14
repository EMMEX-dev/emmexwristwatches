import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import { AddToCart } from "@/components/add-to-cart";
import {
  formatKobo,
  getAvailability,
  getDiscount,
  getProductBySlug,
  getRelatedProducts,
  isSupabaseConfigured,
} from "@/lib/catalogue";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return {
    title: product?.name ?? "Watch",
    description: product?.description ?? "Premium wristwatch from Emmex.",
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!isSupabaseConfigured() || !product) notFound();

  const discount = getDiscount(product.original_price, product.selling_price);
  const availability = getAvailability(product.stock_quantity);
  const inStock = product.stock_quantity > 0;
  const related = await getRelatedProducts(product);

  return (
    <main className="flex-1 bg-white">
      <section className="container-shell py-10 sm:py-16">
        <nav className="mb-7 text-xs text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-gold">Shop</Link>
          {product.category?.name && (
            <>
              <span className="mx-2">/</span>
              <Link href={`/shop?category=${product.category.slug}`} className="hover:text-gold">
                {product.category.name}
              </Link>
            </>
          )}
          <span className="mx-2">/</span>
          <span>{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={product.images ?? []} name={product.name} />
          <div className="lg:py-4">
            {product.category?.name && (
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
                {product.category.name}
              </p>
            )}
            <h1 className="mt-3 font-display text-4xl sm:text-5xl">{product.name}</h1>
            <div className="mt-6 flex items-end gap-4">
              <p className="text-3xl font-bold">{formatKobo(product.selling_price)}</p>
              {discount > 0 && (
                <>
                  <p className="pb-1 text-lg text-muted line-through">
                    {formatKobo(product.original_price)}
                  </p>
                  <p className="mb-1 bg-gold px-3 py-1 text-xs font-bold">-{discount}%</p>
                </>
              )}
            </div>
            <p className={`mt-5 text-xs font-bold uppercase tracking-[0.12em] ${inStock ? "text-emerald-700" : "text-red-700"}`}>
              {availability}
            </p>
            <p className="mt-7 max-w-xl leading-8 text-muted">{product.description}</p>
            <div className="mt-8 border-y border-line py-7">
              <AddToCart product={product} />
              <p className="mt-4 text-xs leading-6 text-muted">
                Secure checkout and delivery details are available during checkout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-[#f7f5f0] py-16">
          <div className="container-shell">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">You may also like</p>
            <h2 className="mt-3 font-display text-4xl">Related watches</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
