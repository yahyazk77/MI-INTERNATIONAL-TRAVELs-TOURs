import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, MoonStar, Plane } from "lucide-react";
import type { UmrahPackage } from "@/lib/types";
import { formatDate, formatPkr } from "@/lib/utils";

export function PackageCard({
  umrahPackage,
  priority = false,
}: {
  umrahPackage: UmrahPackage;
  priority?: boolean;
}) {
  const href = `/portal/packages/${umrahPackage.id}`;

  return (
    <Link
      href={href}
      aria-label={`View details for ${umrahPackage.name}`}
      className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-line bg-white shadow-[0_1px_2px_rgba(6,61,45,0.03),0_20px_45px_-34px_rgba(6,61,45,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-[0_24px_55px_-32px_rgba(6,61,45,0.35)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-mist">
        <Image
          src={umrahPackage.image}
          alt={`${umrahPackage.name} — ${umrahPackage.category} Umrah package`}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/55 via-transparent to-transparent" />

        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-brand-deep shadow-sm backdrop-blur">
            {umrahPackage.category}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[0.62rem] font-semibold shadow-sm backdrop-blur ${
              umrahPackage.available
                ? "bg-emerald-600/90 text-white"
                : "bg-brand-deep/80 text-white/80"
            }`}
          >
            {umrahPackage.available ? "Available" : "Unavailable"}
          </span>
        </div>

        <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-[0.7rem] font-medium text-white/90">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep/45 px-2.5 py-1 backdrop-blur-sm">
            <CalendarDays className="h-3.5 w-3.5" />
            {umrahPackage.durationDays} days
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep/45 px-2.5 py-1 backdrop-blur-sm">
            <Plane className="h-3.5 w-3.5" />
            {formatDate(umrahPackage.departureDate)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.3rem] font-semibold leading-tight text-brand-deep transition-colors group-hover:text-brand">
            {umrahPackage.name}
          </h3>
          <MoonStar className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
        </div>

        <p className="mt-2 line-clamp-2 text-[0.83rem] leading-6 text-muted">
          {umrahPackage.shortDescription}
        </p>

        <div className="mt-4 space-y-2.5 border-y border-line/80 py-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand-light text-brand">
              <Building2 className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                Makkah · {umrahPackage.makkahHotel.nights} nights
              </p>
              <p className="mt-0.5 truncate text-[0.78rem] font-semibold text-ink">
                {umrahPackage.makkahHotel.name}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand-light text-brand">
              <Building2 className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                Madinah · {umrahPackage.madinahHotel.nights} nights
              </p>
              <p className="mt-0.5 truncate text-[0.78rem] font-semibold text-ink">
                {umrahPackage.madinahHotel.name}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
              Starting from
            </p>
            <p className="mt-0.5 font-display text-[1.35rem] font-semibold text-brand-deep">
              {formatPkr(umrahPackage.pricePkr)}
            </p>
            <p className="text-[0.62rem] text-muted">per person · demo price</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-light px-3 py-2 text-[0.72rem] font-bold text-brand transition-colors group-hover:bg-brand group-hover:text-white">
            View details
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
