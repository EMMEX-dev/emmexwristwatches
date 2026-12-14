import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <main className="flex-1 bg-[#f7f5f0]">
      <section className="bg-[#111111] py-20 text-white sm:py-24">
        <div className="container-shell max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-gold">Our story</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight sm:text-6xl">
            Modern luxury, measured in moments.
          </h1>
        </div>
      </section>
      <section className="container-shell py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <h2 className="font-display text-4xl">A refined destination for wristwatches.</h2>
          <p className="text-base leading-8 text-muted">
            Emmex Luxury Wristwatches is built around a simple standard: every
            timepiece should combine considered design, dependable quality, and
            a distinct sense of style. Our collection is designed to help customers
            choose a watch with confidence for everyday wear and meaningful moments.
          </p>
        </div>
      </section>
    </main>
  );
}
