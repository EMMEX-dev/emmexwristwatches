import { Camera, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { contactConfig, whatsappChatUrl } from "@/lib/contact";

export function Footer() {
  return (
    <footer className="mt-auto bg-[#111111] text-white">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
        <div>
          <Link href="/" className="font-display text-2xl tracking-[0.14em]">
            EMMEX
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-zinc-400">
            Fine wristwatches selected for distinctive style, lasting quality,
            and everyday confidence.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
            Explore
          </h2>
          <div className="mt-5 flex flex-col gap-3">
            {siteConfig.navItems.slice(1).map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-zinc-400 hover:text-white">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
            Customer Care
          </h2>
          <div className="mt-5 flex flex-col gap-3">
            <Link href="/account" className="text-sm text-zinc-400 hover:text-white">My Account</Link>
            <Link href="/track-order" className="text-sm text-zinc-400 hover:text-white">Track Order</Link>
            <Link href="/contact" className="text-sm text-zinc-400 hover:text-white">Contact Us</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
            WhatsApp
          </h2>
          <div className="mt-5 flex flex-col gap-3">
            <a href={whatsappChatUrl} target="_blank" rel="noreferrer" className="text-sm text-zinc-400 hover:text-white">
              Chat with us on WhatsApp
            </a>
            <a href={contactConfig.whatsappGroupUrl} target="_blank" rel="noreferrer" className="text-sm text-zinc-400 hover:text-white">
              Join our WhatsApp group
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-4 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Emmex Luxury Wristwatches.</p>
          <div className="flex items-center gap-4" aria-label="Social links">
            <Camera size={17} aria-hidden="true" />
            <MessageCircle size={17} aria-hidden="true" />
            <Mail size={17} aria-hidden="true" />
          </div>
        </div>
      </div>
    </footer>
  );
}
