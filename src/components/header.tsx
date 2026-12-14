"use client";

import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { siteConfig } from "@/lib/site";
import { useCart } from "@/components/cart-provider";

export function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#111111] text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
      <div className="container-shell flex h-20 items-center justify-between">
        <Link href="/" className="shrink-0" aria-label="Emmex home">
          <Image
            src="/images/emmex-logo-header.png"
            alt="Emmex Luxury Wristwatches"
            width={380}
            height={220}
            priority
            className="h-16 w-auto object-contain sm:h-[72px]"
          />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {siteConfig.navItems.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link text-xs font-bold uppercase tracking-[0.12em]">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/shop"
            className="flex h-10 w-10 items-center justify-center text-zinc-300 transition hover:text-gold"
            aria-label="Search products"
          >
            <Search size={20} strokeWidth={1.6} />
          </Link>
          <Link
            href="/login"
            className="hidden h-10 w-10 items-center justify-center text-zinc-300 transition hover:text-gold sm:flex"
            aria-label="Account login"
          >
            <UserRound size={20} strokeWidth={1.6} />
          </Link>
          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center text-zinc-300 transition hover:text-gold"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={20} strokeWidth={1.6} />
            {count > 0 && (
              <span className="absolute right-0 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-[#111111]">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="ml-1 flex h-10 w-10 items-center justify-center lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          className="absolute inset-x-0 top-20 border-t border-white/10 bg-[#111111] px-5 py-5 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="container-shell flex flex-col">
            {siteConfig.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-white/10 py-4 text-sm font-bold uppercase tracking-[0.12em] text-zinc-200"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="py-4 text-sm font-bold uppercase tracking-[0.12em] text-gold"
              onClick={() => setOpen(false)}
            >
              Account
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
