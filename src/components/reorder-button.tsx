"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useCart } from "@/components/cart-provider";

type ReorderItem = {
  product_id: string;
  quantity: number;
};

export function ReorderButton({ items }: { items: ReorderItem[] }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { addItem } = useCart();
  const router = useRouter();

  async function reorder() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/cart/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.product_id,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to reorder");
      data.items.forEach((item: {
        productId: string;
        slug: string;
        name: string;
        image: string | null;
        unitPrice: number;
        originalPrice: number;
        stockQuantity: number;
        quantity: number;
      }) => {
        addItem(
          {
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            image: item.image,
            unitPrice: item.unitPrice,
            originalPrice: item.originalPrice,
            stockQuantity: item.stockQuantity,
          },
          item.quantity,
        );
      });
      router.push("/cart");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to reorder");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={reorder}
        disabled={loading}
        aria-busy={loading}
        className="outline-button group gap-3 border-[#111111] bg-[#111111] px-6 text-white shadow-[0_8px_20px_rgba(17,17,17,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#111111] hover:text-gold disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-white/15">
          <RefreshCw
            size={16}
            className={
              loading
                ? "animate-spin"
                : "transition-transform duration-500 group-hover:rotate-[-45deg]"
            }
          />
        </span>
        <span>{loading ? "Adding to cart..." : "Reorder"}</span>
        {!loading && (
          <ArrowRight
            size={15}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        )}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
