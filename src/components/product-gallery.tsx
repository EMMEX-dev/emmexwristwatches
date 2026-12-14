"use client";

import Image from "next/image";
import { Maximize2 } from "lucide-react";
import { useState } from "react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const gallery = images?.length ? images : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const activeImage = gallery[activeIndex];

  if (!activeImage) {
    return (
      <div className="aspect-square border border-line bg-[#efede7]">
        <div className="flex h-full items-center justify-center font-display text-4xl text-muted">
          EMMEX
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="relative aspect-square overflow-hidden border border-line bg-[#efede7]">
        <Image
          src={activeImage}
          alt={`${name} - image ${activeIndex + 1}`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center border border-white/40 bg-black/70 text-white transition hover:bg-black"
          aria-label="Expand product image"
        >
          <Maximize2 size={18} />
        </button>
      </div>
      {gallery.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {gallery.slice(0, 5).map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative aspect-square overflow-hidden border bg-[#efede7] ${index === activeIndex ? "border-gold" : "border-line"}`}
              aria-label={`View image ${index + 1}`}
            >
              <Image src={image} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      {expanded && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded product image"
          onClick={() => setExpanded(false)}
        >
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="absolute right-5 top-5 text-3xl text-white"
            aria-label="Close expanded image"
          >
            ×
          </button>
          <div className="relative h-[85vh] w-[90vw]">
            <Image src={activeImage} alt={name} fill sizes="90vw" className="object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
