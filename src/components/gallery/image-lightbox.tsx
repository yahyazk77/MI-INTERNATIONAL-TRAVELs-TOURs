"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/lib/types";
import { useIsClient } from "@/lib/hooks/use-is-client";

export function ImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
}: {
  images: GalleryImage[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (next: number) => void;
}) {
  const mounted = useIsClient();

  const goPrevious = useCallback(() => {
    if (index === null) return;
    onIndexChange((index - 1 + images.length) % images.length);
  }, [index, images.length, onIndexChange]);

  const goNext = useCallback(() => {
    if (index === null) return;
    onIndexChange((index + 1) % images.length);
  }, [index, images.length, onIndexChange]);

  useEffect(() => {
    if (index === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") goPrevious();
      if (event.key === "ArrowRight") goNext();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [index, onClose, goPrevious, goNext]);

  if (!mounted || index === null || !images[index]) return null;
  const active = images[index];

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex flex-col bg-[#041a13]/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Image viewer: ${active.caption}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
          {index + 1} / {images.length}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 pb-2 sm:px-16">
        <button
          type="button"
          onClick={goPrevious}
          aria-label="Previous image"
          className="absolute left-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-5"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="relative h-full max-h-[70vh] w-full max-w-6xl">
          <Image
            src={active.src}
            alt={active.alt}
            fill
            sizes="100vw"
            className="object-contain"
            priority
          />
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next image"
          className="absolute right-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="px-6 pb-6 text-center">
        <p className="text-sm font-medium text-white/85">{active.caption}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-gold">{active.category}</p>
      </div>
    </div>,
    document.body,
  );
}
