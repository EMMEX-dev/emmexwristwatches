import { ArrowRight, Gem, PackageCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getFeaturedProducts } from "@/lib/catalogue";
import { FeaturedWatches } from "@/components/featured-watches";
import { ShopByStyle } from "@/components/shop-by-style";

async function FeaturedSection() {
  const featuredProducts = await getFeaturedProducts();
  return <FeaturedWatches products={featuredProducts} />;
}

function FeaturedFallback() {
  return (
    <section className="bg-[#153d35] py-20 sm:py-24" aria-label="Featured watches loading">
      <div className="container-shell">
        <div className="mb-9">
          <div className="h-3 w-32 animate-pulse bg-white/15" />
          <div className="mt-4 h-10 w-64 animate-pulse bg-white/15" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="animate-pulse">
              <div className="aspect-[4/5] bg-[#254d43]" />
              <div className="h-28 border border-t-0 border-[#c3d3c7] bg-[#dce8df] p-5">
                <div className="h-3 w-24 bg-[#dce7df]" />
                <div className="mt-4 h-5 w-36 bg-[#dce7df]" />
                <div className="mt-4 h-4 w-20 bg-[#dce7df]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative isolate min-h-[620px] overflow-hidden bg-[#0c2825] text-white lg:min-h-[680px]">
        <Image
          src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1800&q=88"
          alt="Luxury wristwatch in an elegant setting"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071c19] via-[#0b211f]/85 to-[#102d28]/25" />
        <div className="container-shell relative flex min-h-[620px] items-center lg:min-h-[680px]">
          <div className="max-w-2xl py-20">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.32em] text-[#e0c780]">
              The collection
            </p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl lg:text-[78px]">
              Time, elevated
              <span className="block italic text-[#e0c780]">with distinction.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-[#d9e4de] sm:text-lg">
              Curated wristwatches for moments that deserve more than ordinary
              timekeeping.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="gold-button">
                Explore collection
                <ArrowRight size={16} />
              </Link>
              <Link href="/about" className="outline-button">
                Our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#cbd9ce] bg-[#dce8df]">
        <div className="container-shell grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            {
              icon: ShieldCheck,
              title: "Authenticity assured",
              copy: "Carefully selected timepieces.",
            },
            {
              icon: PackageCheck,
              title: "Secure delivery",
              copy: "Protected nationwide shipping.",
            },
            {
              icon: Gem,
              title: "Premium selection",
              copy: "Distinctive designs for every style.",
            },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-center gap-4 py-7 md:px-7 first:md:pl-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e6eee8] text-[#315c4b]">
                <Icon size={23} strokeWidth={1.5} />
              </span>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-[0.08em]">{title}</h2>
                <p className="mt-1 text-sm text-muted">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Suspense fallback={<FeaturedFallback />}>
        <FeaturedSection />
      </Suspense>

      <ShopByStyle />

      <section className="bg-[#12342f] py-20 text-white sm:py-24">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden bg-[#1a443a]">
            <Image
              src="https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=1200&q=85"
              alt="Craftsmanship and detail"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="lg:max-w-lg">
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#e0c780]">
              The Emmex standard
            </p>
            <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
              A considered collection. A lasting impression.
            </h2>
            <p className="mt-6 text-base leading-8 text-[#d0ddd5]">
              Emmex brings together refined design, dependable quality, affordable and a
              modern approach to luxury making exceptional timekeeping
              accessible with confidence.
            </p>
            <Link href="/about" className="outline-button mt-8">
              Discover Emmex
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
