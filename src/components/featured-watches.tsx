"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatKobo } from "@/lib/money";
import type { Product } from "@/types/catalogue";

function getDiscount(originalPrice: number, sellingPrice: number) {
  if (originalPrice <= 0 || sellingPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function FeaturedWatches({ products }: { products: Product[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState<string[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => (entry.target as HTMLElement).dataset.productId)
          .filter((id): id is string => Boolean(id));
        if (newlyVisible.length) {
          setEntered((current) => [...new Set([...current, ...newlyVisible])]);
          entries
            .filter((entry) => entry.isIntersecting)
            .forEach((entry) => observer.unobserve(entry.target));
        }
      },
      { threshold: 0.2 },
    );

    section.querySelectorAll<HTMLElement>("[data-product-id]").forEach((card) => {
      observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  if (!products.length) return null;

  return (
    <section
      ref={sectionRef}
      className="featured-watches bg-[#153d35] py-20 text-white sm:py-24"
      aria-labelledby="featured-watches-title"
    >
      <div className="container-shell">
        <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#e0c780]">
              Selected by Emmex
            </p>
            <h2
              id="featured-watches-title"
              className="mt-3 font-display text-4xl text-white sm:text-5xl"
            >
              Featured timepieces
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#d0ddd5]">
              Distinctive watches chosen for timeless style and everyday presence.
            </p>
          </div>
          <Link
            href="/shop?sort=featured"
            className="inline-flex items-center gap-2 self-start border-b border-[#e0c780] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#e0c780] transition-colors hover:text-white sm:self-auto"
          >
            View the collection <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => {
            const image = product.images?.[0];
            const discount = getDiscount(
              product.original_price,
              product.selling_price,
            );
            return (
              <article
                key={product.id}
                data-product-id={product.id}
                className={`featured-watch-card group ${entered.includes(product.id) ? "is-entered" : ""}`}
                style={{ "--watch-index": index } as CSSProperties}
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="featured-watch-card__image relative block aspect-[4/5] overflow-hidden bg-[#dce7df]"
                  aria-label={`View ${product.name}`}
                >
                  {image ? (
                    <Image
                      src={image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="featured-watch-card__photo object-cover"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center font-display text-2xl text-muted">
                      EMMEX
                    </span>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90" />
                  {discount > 0 && (
                    <span className="absolute left-4 top-4 bg-[#111111] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-gold">
                      Save {discount}%
                    </span>
                  )}
                  <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-[#111111] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight size={17} />
                  </span>
                </Link>
                <div className="border border-t-0 border-[#b9cdbf] bg-[#dce8df] p-4 sm:p-5 text-[#17231d]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#315c4b]">
                    {product.category?.name ?? "Emmex collection"}
                  </p>
                  <Link href={`/product/${product.slug}`}>
                    <h3 className="mt-2 line-clamp-1 font-display text-xl transition-colors group-hover:text-gold-dark">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="mt-4 flex items-end justify-between gap-2">
                    <div>
                      <p className="font-bold">{formatKobo(product.selling_price)}</p>
                      {discount > 0 && (
                        <p className="mt-1 text-xs text-muted line-through">
                          {formatKobo(product.original_price)}
                        </p>
                      )}
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-muted">
                      {product.stock_quantity === 0
                        ? "Out of stock"
                        : product.stock_quantity <= 5
                          ? "Low stock"
                          : "In stock"}
                    </span>
                  </div>
                  <Link
                    href={`/product/${product.slug}`}
                    className="mt-5 flex min-h-11 items-center justify-center gap-2 border border-[#315c4b] text-[10px] font-bold uppercase tracking-[0.14em] transition-colors hover:border-[#12342f] hover:bg-[#12342f] hover:text-[#e0c780]"
                  >
                    Discover this watch <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
