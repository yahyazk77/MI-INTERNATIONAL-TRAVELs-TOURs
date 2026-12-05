"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Expand, Images } from "lucide-react";
import { GALLERY_CATEGORIES, GALLERY_IMAGES } from "@/lib/data/gallery";
import { ImageLightbox } from "@/components/gallery/image-lightbox";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

type Category = (typeof GALLERY_CATEGORIES)[number];

export function GalleryGrid() {
  const [category, setCategory] = useState<Category>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const images = useMemo(
    () =>
      category === "All"
        ? GALLERY_IMAGES
        : GALLERY_IMAGES.filter((image) => image.category === category),
    [category],
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div
          className="chip-rail"
          role="group"
          aria-label="Filter gallery by category"
        >
          {GALLERY_CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCategory(item);
                  setActiveIndex(null);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-[0.75rem] font-semibold transition-all",
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-white text-ink/65 hover:border-brand/30 hover:bg-brand-mist hover:text-brand",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
        <p className="inline-flex items-center gap-2 text-xs text-muted">
          <Images className="h-4 w-4 text-brand" />
          {images.length} photographs
        </p>
      </div>

      {images.length === 0 ? (
        <EmptyState
          title="No photographs here yet"
          description="Choose another category to explore the collection."
          icon={Images}
        />
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {images.map((image, index) => (
            <button
              key={`${image.src}-${image.caption}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-brand-mist text-left ring-1 ring-line transition-shadow duration-300 hover:shadow-[0_24px_50px_-30px_rgba(6,61,45,0.5)]",
                index % 5 === 0 ? "aspect-[4/5]" : "aspect-[4/3]",
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/75 via-brand-deep/5 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
              <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                <Expand className="h-4 w-4" />
              </span>
              <div className="absolute inset-x-4 bottom-4">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold">
                  {image.category}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{image.caption}</p>
                <span className="sr-only">— open larger image</span>
              </div>
            </button>
          ))}
        </div>
      )}

      <ImageLightbox
        images={images}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onIndexChange={setActiveIndex}
      />
    </div>
  );
}
