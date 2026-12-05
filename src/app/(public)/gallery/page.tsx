import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Explore Makkah, Madinah, hotels, and journey moments through the MI International Travels And Tours photo gallery.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: `Gallery | ${SITE_NAME}`,
    description:
      "A visual journey through Makkah, Madinah, and the thoughtful details of an Umrah experience.",
    images: ["/images/kaaba-hero.jpg"],
  },
};

export default function GalleryPage() {
  return (
    <>
      <section className="border-b border-line bg-brand-mist/60">
        <div className="container-page py-14 lg:py-20">
          <span className="eyebrow">Gallery</span>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-brand-deep sm:text-5xl">
            The places, the stays, the quiet moments.
          </h1>
          <p className="mt-5 max-w-2xl text-[0.95rem] leading-7 text-muted">
            A curated glimpse of Makkah and Madinah, the accommodation we look for, and the
            journey in between. Open any photograph for a closer view.
          </p>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <GalleryGrid />
        <div className="mt-10 rounded-2xl border border-line bg-brand-mist/50 p-5">
          <p className="text-xs leading-6 text-muted">
            <strong className="font-semibold text-ink">Photography note:</strong> Images are
            sourced from Wikimedia Commons and Unsplash for this demonstration. Hotel and
            travel photographs are illustrative and do not represent specific properties
            offered in the sample packages.
          </p>
        </div>
      </section>
    </>
  );
}
