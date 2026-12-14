"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const styles = [
  {
    name: "Classic",
    number: "01",
    description: "Enduring design, made for every day.",
    image:
      "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1100&q=88",
  },
  {
    name: "Modern",
    number: "02",
    description: "Clean lines with a contemporary edge.",
    image:
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1100&q=88",
  },
  {
    name: "Statement",
    number: "03",
    description: "Distinctive pieces that stand apart.",
    image:
      "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=1100&q=88",
  },
];

export function ShopByStyle() {
  const sectionRef = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="shop-style-section bg-[#dce8df] py-20 sm:py-24"
      aria-labelledby="shop-style-title"
    >
      <div className="container-shell">
        <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#315c4b]">
              Curated for you
            </p>
            <h2
              id="shop-style-title"
              className="mt-3 font-display text-4xl sm:text-5xl"
            >
              Shop by style
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
              Find a timepiece that feels like it was made for you.
            </p>
          </div>
          <Link
            href="/categories"
            className="group inline-flex items-center gap-2 self-start border-b border-[#315c4b] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#315c4b] transition-colors hover:text-[#1f4436] sm:self-auto"
          >
            View all categories
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {styles.map((style, index) => (
            <Link
              key={style.name}
              href={`/shop?category=${style.name.toLowerCase()}`}
              className={`style-watch-card group ${entered ? "is-entered" : ""}`}
              style={{ "--style-index": index } as CSSProperties}
            >
              <span className="style-watch-card__image relative block aspect-[4/5] overflow-hidden bg-[#dce7df]">
                <Image
                  src={style.image}
                  alt={`${style.name} wristwatch style`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="style-watch-card__photo object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#071c19]/90 via-[#0b211f]/20 to-[#071c19]/5 transition-colors duration-500 group-hover:from-[#061714]/95" />
                <span className="absolute inset-4 border border-white/0 transition-all duration-500 group-hover:inset-5 group-hover:border-white/50" />

                <span className="absolute inset-x-6 top-6 flex items-center justify-between text-[10px] font-bold tracking-[0.18em] text-white/85">
                  <span>EMMEX COLLECTION</span>
                  <span>{style.number}</span>
                </span>

                <span className="absolute inset-x-6 bottom-7 text-white sm:inset-x-8 sm:bottom-9">
                  <span className="block h-px w-9 bg-[#e0c780] transition-all duration-500 group-hover:w-16" />
                  <span className="mt-4 block font-display text-4xl sm:text-[42px]">
                    {style.name}
                  </span>
                  <span className="mt-2 block text-sm text-white/75">
                    {style.description}
                  </span>
                  <span className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#e0c780]">
                    Explore style
                    <ArrowUpRight
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
