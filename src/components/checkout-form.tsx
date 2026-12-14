"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatKobo } from "@/lib/money";
import type { CartItem } from "@/types/cart";

type Address = {
  id: string;
  label: string;
  full_name: string;
  phone: string;
  address: string;
  state: string;
  city: string;
  is_default: boolean;
};

type Profile = {
  full_name: string;
  phone: string | null;
};

export function CheckoutForm({
  profile,
  addresses,
}: {
  profile: Profile;
  addresses: Address[];
}) {
  const { items, clearCart } = useCart();
  const [validatedItems, setValidatedItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(250000);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => `EMX-${crypto.randomUUID()}`);

  const defaultAddress = useMemo(
    () => addresses.find((address) => address.is_default) ?? addresses[0],
    [addresses],
  );
  const [form, setForm] = useState({
    fullName: defaultAddress?.full_name ?? profile.full_name,
    phone: defaultAddress?.phone ?? profile.phone ?? "",
    address: defaultAddress?.address ?? "",
    state: defaultAddress?.state ?? "",
    city: defaultAddress?.city ?? "",
    instructions: "",
  });

  useEffect(() => {
    if (items.length === 0) {
      return;
    }
    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to validate cart");
        setValidatedItems(data.items);
        setSubtotal(data.subtotal);
        setDeliveryFee(data.deliveryFee);
        setError("");
      })
      .catch((caught: Error) => setError(caught.message))
      .finally(() => setLoading(false));
  }, [items]);

  function selectAddress(address: Address) {
    setForm({
      fullName: address.full_name,
      phone: address.phone,
      address: address.address,
      state: address.state,
      city: address.city,
      instructions: "",
    });
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="border border-line bg-white px-6 py-14 text-center">
        <h2 className="font-display text-3xl">Your cart is empty</h2>
        <Link href="/shop" className="gold-button mt-7">Continue shopping</Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (submitting) return;
        setSubmitting(true);
        setError("");
        try {
          const data = new FormData(event.currentTarget);
          const response = await fetch("/api/payments/initialize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cartItems: validatedItems.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
              })),
              idempotencyKey: data.get("idempotencyKey"),
              fullName: data.get("fullName"),
              phone: data.get("phone"),
              address: data.get("address"),
              state: data.get("state"),
              city: data.get("city"),
              instructions: data.get("instructions"),
            }),
          });
          const result = await response.json();
          if (!response.ok || !result.authorizationUrl) {
            throw new Error(result.error || "Unable to initialize payment");
          }
          clearCart();
          window.location.assign(result.authorizationUrl);
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Unable to initialize payment");
          setSubmitting(false);
        }
      }}
      className="grid gap-8 lg:grid-cols-[1fr_360px]"
    >
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      {error && <p className="lg:col-span-2 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="space-y-6">
        {addresses.length > 0 && (
          <div className="border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Saved addresses</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {addresses.map((address) => (
                <button
                  type="button"
                  key={address.id}
                  onClick={() => selectAddress(address)}
                  className="border border-line p-4 text-left text-sm hover:border-gold"
                >
                  <strong>{address.label}</strong>
                  <span className="mt-1 block text-muted">{address.address}, {address.city}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Delivery information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <input name="fullName" required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder="Full name" aria-label="Full name" className="h-12 border border-line px-4" />
            <input name="phone" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone number" aria-label="Phone number" className="h-12 border border-line px-4" />
            <input name="state" required value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} placeholder="State" aria-label="State" className="h-12 border border-line px-4" />
            <input name="city" required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} placeholder="City" aria-label="City" className="h-12 border border-line px-4" />
            <textarea name="address" required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Delivery address" aria-label="Delivery address" className="min-h-24 border border-line px-4 py-3 sm:col-span-2" />
            <textarea name="instructions" value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} placeholder="Additional delivery instructions" aria-label="Additional delivery instructions" className="min-h-20 border border-line px-4 py-3 sm:col-span-2" />
          </div>
        </div>
      </div>
      <aside className="h-fit border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Your order</h2>
        {loading ? (
          <p className="mt-5 text-sm text-muted">Validating cart...</p>
        ) : (
          <div className="mt-5 divide-y divide-line">
            {validatedItems.map((item) => (
              <div key={item.productId} className="flex gap-3 py-4">
                <div className="relative h-16 w-16 shrink-0 bg-[#efede7]">
                  {item.image ? <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{item.name}</p>
                  <p className="mt-1 text-xs text-muted">Qty {item.quantity}</p>
                </div>
                <strong className="text-sm">{formatKobo(item.unitPrice * item.quantity)}</strong>
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between"><span className="text-muted">Subtotal</span><strong>{formatKobo(subtotal)}</strong></div>
          <div className="flex justify-between"><span className="text-muted">Delivery fee</span><strong>{formatKobo(deliveryFee)}</strong></div>
          <div className="flex justify-between border-t border-line pt-4 text-base"><span>Total</span><strong>{formatKobo(subtotal + deliveryFee)}</strong></div>
        </div>
        <button
          type="submit"
          disabled={loading || submitting || !!error || validatedItems.length === 0}
          className="gold-button mt-6 w-full disabled:cursor-not-allowed disabled:border-zinc-300 disabled:bg-zinc-300"
        >
          {submitting ? "Opening Paystack..." : "Pay securely"}
        </button>
        <p className="mt-3 text-center text-xs leading-5 text-muted">Secure payment powered by Paystack.</p>
      </aside>
    </form>
  );
}
