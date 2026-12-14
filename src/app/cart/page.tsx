"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatKobo } from "@/lib/money";

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <main className="flex-1 bg-[#f7f5f0] py-16 sm:py-20">
        <div className="container-shell max-w-4xl">
          <h1 className="font-display text-5xl">Shopping cart</h1>
          <div className="mt-10 border border-line bg-white px-6 py-14 text-center">
            <h2 className="font-display text-3xl">Your cart is empty</h2>
            <p className="mt-3 text-sm text-muted">Discover timepieces for every occasion.</p>
            <Link href="/shop" className="gold-button mt-7">Continue shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#f7f5f0] py-12 sm:py-16">
      <div className="container-shell">
        <h1 className="font-display text-5xl">Shopping cart</h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="border border-line bg-white">
            {items.map((item) => (
              <div key={item.productId} className="grid grid-cols-[92px_1fr] gap-4 border-b border-line p-4 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:p-6">
                <Link href={`/product/${item.slug}`} className="relative h-24 overflow-hidden bg-[#efede7] sm:h-32">
                  {item.image ? (
                    <Image src={item.image} alt={item.name} fill sizes="120px" className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-xs text-muted">EMMEX</div>
                  )}
                </Link>
                <div>
                  <Link href={`/product/${item.slug}`} className="font-display text-xl">{item.name}</Link>
                  <p className="mt-2 text-sm font-bold">{formatKobo(item.unitPrice)}</p>
                  {item.originalPrice > item.unitPrice && (
                    <p className="mt-1 text-xs text-muted line-through">{formatKobo(item.originalPrice)}</p>
                  )}
                  <div className="mt-4 flex h-10 w-[126px] items-center border border-line">
                    <button type="button" onClick={() => setQuantity(item.productId, item.quantity - 1)} disabled={item.quantity <= 1} className="flex h-full w-10 items-center justify-center disabled:text-zinc-300" aria-label={`Decrease ${item.name} quantity`}><Minus size={14} /></button>
                    <span className="flex h-full w-[46px] items-center justify-center border-x border-line text-sm">{item.quantity}</span>
                    <button type="button" onClick={() => setQuantity(item.productId, item.quantity + 1)} disabled={item.quantity >= item.stockQuantity} className="flex h-full w-10 items-center justify-center disabled:text-zinc-300" aria-label={`Increase ${item.name} quantity`}><Plus size={14} /></button>
                  </div>
                </div>
                <button type="button" onClick={() => removeItem(item.productId)} className="col-start-2 flex h-9 items-center gap-2 text-xs font-bold uppercase text-red-700 sm:col-start-auto sm:row-start-1" aria-label={`Remove ${item.name}`}>
                  <Trash2 size={15} /> Remove
                </button>
              </div>
            ))}
          </div>
          <aside className="h-fit border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Order summary</h2>
            <div className="mt-5 flex justify-between border-t border-line pt-5">
              <span className="text-sm text-muted">Subtotal</span>
              <strong>{formatKobo(subtotal)}</strong>
            </div>
            <p className="mt-3 text-xs leading-6 text-muted">Delivery fee is calculated at checkout.</p>
            <Link href="/checkout" className="gold-button mt-6 w-full">Proceed to checkout</Link>
            <Link href="/shop" className="mt-4 block text-center text-xs font-bold uppercase tracking-[0.12em] underline underline-offset-4">Continue shopping</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
