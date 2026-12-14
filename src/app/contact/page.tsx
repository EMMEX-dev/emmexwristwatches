import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, MessageCircle, UsersRound } from "lucide-react";
import { contactConfig, whatsappChatUrl } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Emmex Luxury Wristwatches or join our WhatsApp community.",
};

export default function ContactPage() {
  return (
    <main className="flex-1 bg-[#f7f5f0]">
      <section className="relative isolate min-h-[410px] overflow-hidden bg-[#10100f] text-white sm:min-h-[470px]">
        <Image
          src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1800&q=85"
          alt="A refined wristwatch from the Emmex collection"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10100f] via-[#10100f]/85 to-[#10100f]/30" />
        <div className="container-shell relative flex min-h-[410px] items-center py-16 sm:min-h-[470px]">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
              <span className="h-px w-8 bg-gold" />
              Customer care
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">
              Contact <span className="text-gold">Emmex.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300 sm:text-lg sm:leading-8">
              A question about a timepiece or your order? We’d be glad to hear
              from you. Choose the best way to connect below.
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      </section>

      <section className="container-shell relative z-10 -mt-10 pb-16 sm:-mt-14 sm:pb-20">
        <div className="grid gap-5 md:grid-cols-2">
          <a
            href={whatsappChatUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex min-h-[250px] flex-col justify-between border border-[#d8e6db] bg-white p-6 shadow-[0_16px_50px_rgba(17,17,17,0.08)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_22px_60px_rgba(17,17,17,0.13)] sm:p-8"
          >
            <span className="flex items-start justify-between gap-5">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1f9d55] text-white shadow-sm">
                <MessageCircle size={25} strokeWidth={1.7} />
              </span>
              <ArrowUpRight
                size={21}
                className="text-[#188447] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                aria-hidden="true"
              />
            </span>
            <span className="mt-8">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#188447]">
                Personal assistance
              </span>
              <span className="mt-2 block font-display text-2xl text-[#111111] sm:text-3xl">
                Chat with us
              </span>
              <span className="mt-3 block max-w-sm text-sm leading-6 text-muted">
                Ask about a watch, product availability, or an order.
              </span>
            </span>
            <span className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 self-start bg-[#1f9d55] px-5 text-xs font-bold uppercase tracking-[0.14em] text-white transition group-hover:bg-[#188447]">
              Start a conversation
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </a>

          <a
            href={contactConfig.whatsappGroupUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex min-h-[250px] flex-col justify-between border border-line bg-white p-6 shadow-[0_16px_50px_rgba(17,17,17,0.08)] transition duration-200 hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_22px_60px_rgba(17,17,17,0.13)] sm:p-8"
          >
            <span className="flex items-start justify-between gap-5">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-[#f6f1e7] text-gold-dark">
                <UsersRound size={25} strokeWidth={1.6} />
              </span>
              <ArrowUpRight
                size={21}
                className="text-gold-dark transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                aria-hidden="true"
              />
            </span>
            <span className="mt-8">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark">
                The Emmex community
              </span>
              <span className="mt-2 block font-display text-2xl text-[#111111] sm:text-3xl">
                Join our group
              </span>
              <span className="mt-3 block text-sm leading-6 text-muted">
                Follow collection news, offers, and updates from Emmex.
              </span>
            </span>
            <span className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 self-start border border-[#111111] px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#111111] transition group-hover:border-gold group-hover:text-gold-dark">
              Join the group
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </a>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-l-2 border-gold bg-white/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark">
              Emmex Luxury Wristwatches
            </p>
            <p className="mt-1 text-sm leading-6 text-muted">
              We look forward to helping you find the right timepiece.
            </p>
          </div>
          <span className="font-display text-lg italic text-[#111111]">
            Time, elevated.
          </span>
        </div>
      </section>
    </main>
  );
}
