"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import type { GalleryImage } from "@/lib/types";
import { ImageLightbox } from "@/components/gallery/image-lightbox";
import { cn } from "@/lib/utils";

export function PackageGallery({
  images,
  packageName,
}: {
  images: string[];
  packageName: string;
}) {
  const [selected, setSelected] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const galleryImages = useMemo<GalleryImage[]>(
    () =>
      images.map((src, index) => ({
        src,
        alt: `${packageName} accommodation and journey image ${index + 1}`,
        caption: `${packageName} · demonstration image ${index + 1}`,
        category: index === 0 ? "Makkah" : index === 1 ? "Hotels" : "Madinah",
      })),
    [images, packageName],
  );

  const active = galleryImages[selected] ?? galleryImages[0];

  if (!active) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setLightboxIndex(selected)}
        aria-label={`Open larger image of ${packageName}`}
        className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-brand-mist ring-1 ring-line"
      >
        <Image
          src={active.src}
          alt={active.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/30 to-transparent" />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[0.68rem] font-semibold text-brand-deep backdrop-blur">
          <Expand className="h-3.5 w-3.5" />
          View gallery
        </span>
      </button>

      {galleryImages.length > 1 ? (
        <div className="mt-3 grid grid-cols-3 gap-3">
          {galleryImages.map((image, index) => (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={selected === index}
              className={cn(
                "relative aspect-[4/3] overflow-hidden rounded-xl ring-2 transition-all",
                selected === index
                  ? "ring-brand"
                  : "ring-transparent opacity-75 hover:opacity-100",
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      <ImageLightbox
        images={galleryImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={(next) => {
          setLightboxIndex(next);
          setSelected(next);
        }}
      />
    </div>
  );
}
