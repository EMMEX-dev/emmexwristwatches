"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { QuantitySelector } from "@/components/quantity-selector";

type AddToCartProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    images: string[];
    selling_price: number;
    original_price: number;
    stock_quantity: number;
  };
};

export function AddToCart({ product }: AddToCartProps) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const inStock = product.stock_quantity > 0;

  return (
    <div>
      <QuantitySelector
        max={product.stock_quantity}
        disabled={!inStock}
        onChange={setQuantity}
      />
      <button
        type="button"
        disabled={!inStock}
        onClick={() => {
          addItem(
            {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              image: product.images?.[0] ?? null,
              unitPrice: product.selling_price,
              originalPrice: product.original_price,
              stockQuantity: product.stock_quantity,
            },
            quantity,
          );
          setAdded(true);
          window.setTimeout(() => setAdded(false), 1800);
        }}
        className="gold-button mt-5 w-full sm:w-auto disabled:cursor-not-allowed disabled:border-zinc-300 disabled:bg-zinc-300 disabled:text-zinc-500"
      >
        <ShoppingBag size={16} />
        {inStock ? (added ? "Added to cart" : "Add to cart") : "Out of stock"}
      </button>
    </div>
  );
}
