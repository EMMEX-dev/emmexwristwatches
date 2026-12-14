import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatKobo, getAvailability, getDiscount } from "@/lib/catalogue";
import type { Product } from "@/types/catalogue";

type ProductCardProps = {
  product: Product;
  variant?: "default" | "collection";
};

export function ProductCard({
  product,
  variant = "default",
}: ProductCardProps) {
  const isCollection = variant === "collection";
  const discount = getDiscount(product.original_price, product.selling_price);
  const availability = getAvailability(product.stock_quantity);
  const image = product.images?.[0];

  return (
    <article
      className={
        isCollection
          ? "group overflow-hidden border border-[#d2ddd4] bg-[#e6ede7] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#153d35]/10"
          : "group border border-line bg-white"
      }
    >
      <Link
        href={`/product/${product.slug}`}
        className={`relative block aspect-[4/5] overflow-hidden ${
          isCollection ? "bg-[#dce7df]" : "bg-[#efede7]"
        }`}
        aria-label={`View ${product.name}`}
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl text-muted">
            EMMEX
          </div>
        )}
        {discount > 0 && (
          <span
            className={`absolute left-4 top-4 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] ${
              isCollection
                ? "bg-[#153d35] text-[#e0c780]"
                : "bg-[#111111] text-gold"
            }`}
          >
            Save {discount}%
          </span>
        )}
      </Link>
      <div className="p-5">
        {product.category?.name && (
          <p
            className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
              isCollection ? "text-[#315c4b]" : "text-gold"
            }`}
          >
            {product.category.name}
          </p>
        )}
        <Link href={`/product/${product.slug}`}>
          <h2
            className={`mt-2 font-display text-xl ${
              isCollection
                ? "transition-colors group-hover:text-[#315c4b]"
                : ""
            }`}
          >
            {product.name}
          </h2>
        </Link>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-lg font-bold">{formatKobo(product.selling_price)}</p>
            {discount > 0 && (
              <p className="mt-1 text-sm text-muted line-through">
                {formatKobo(product.original_price)}
              </p>
            )}
          </div>
          <p className={`text-[10px] font-bold uppercase tracking-[0.08em] ${availability === "Out of Stock" ? "text-red-700" : "text-muted"}`}>
            {availability}
          </p>
        </div>
        <Link
          href={`/product/${product.slug}`}
          className={`mt-5 flex h-11 items-center justify-center gap-2 border text-xs font-bold uppercase tracking-[0.12em] transition ${
            isCollection
              ? "border-[#315c4b] text-[#153d35] hover:bg-[#153d35] hover:text-[#e0c780]"
              : "border-[#111111] hover:border-gold hover:text-gold"
          }`}
        >
          View details <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
