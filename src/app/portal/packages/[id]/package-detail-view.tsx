"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  MapPin,
  Plane,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PackageGallery } from "@/components/packages/package-gallery";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { useData } from "@/lib/providers/data-provider";
import { formatDate, formatPkr } from "@/lib/utils";

export function PackageDetailView({ id }: { id: string }) {
  const { packages, ready } = useData();
  const umrahPackage = packages.find((item) => item.id === id);

  if (!ready) return <LoadingState label="Loading journey details…" />;

  if (!umrahPackage) {
    return (
      <EmptyState
        title="This journey could not be found"
        description="The package may have been removed from the demonstration catalogue. Explore the available journeys instead."
        icon={Compass}
        action={<ButtonLink href="/portal/packages">Back to packages</ButtonLink>}
      />
    );
  }

  const bookingAction = umrahPackage.available ? (
    <ButtonLink
      href={`/portal/book/${umrahPackage.id}`}
      size="lg"
      className="w-full"
      rightIcon={<ArrowRight className="h-4 w-4" />}
    >
      Book Now
    </ButtonLink>
  ) : (
    <Button size="lg" className="w-full" disabled>
      Currently unavailable
    </Button>
  );

  return (
    <div className="space-y-6">
      <Link
        href="/portal/packages"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-brand"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to all packages
      </Link>

      <section>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="emerald">{umrahPackage.category}</Badge>
          <Badge tone={umrahPackage.available ? "emerald" : "rose"}>
            {umrahPackage.available ? "Available" : "Unavailable"}
          </Badge>
          <Badge tone="gold">Demo package</Badge>
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-brand-deep sm:text-4xl">
          {umrahPackage.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">
          {umrahPackage.shortDescription}
        </p>
      </section>

      <div className="lg:hidden">
        <div className="surface-card p-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                Starting from
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-brand-deep">
                {formatPkr(umrahPackage.pricePkr)}
              </p>
              <p className="text-[0.62rem] text-muted">per person · demo price</p>
            </div>
            <div className="text-right text-[0.68rem] leading-5 text-muted">
              <p>{umrahPackage.durationDays} days</p>
              <p>{formatDate(umrahPackage.departureDate)}</p>
            </div>
          </div>
          <div className="mt-4">{bookingAction}</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-6">
          <div className="surface-card overflow-hidden p-3 sm:p-4">
            <PackageGallery images={umrahPackage.gallery} packageName={umrahPackage.name} />
          </div>

          <section className="surface-card p-5 sm:p-7">
            <h2 className="font-display text-2xl font-semibold text-brand-deep">
              About this journey
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">{umrahPackage.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-brand-mist/50 p-4">
                <div className="flex items-center gap-2 text-brand">
                  <Building2 className="h-4 w-4" />
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em]">
                    Makkah stay
                  </p>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">
                  {umrahPackage.makkahHotel.name}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {umrahPackage.makkahHotel.rating} · {umrahPackage.makkahHotel.roomType}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-muted">
                  <MapPin className="h-3.5 w-3.5 text-brand" />
                  {umrahPackage.makkahHotel.distance}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[0.68rem] text-muted">
                  <Clock3 className="h-3.5 w-3.5 text-brand" />
                  {umrahPackage.makkahHotel.nights} nights
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-brand-mist/50 p-4">
                <div className="flex items-center gap-2 text-brand">
                  <Building2 className="h-4 w-4" />
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em]">
                    Madinah stay
                  </p>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">
                  {umrahPackage.madinahHotel.name}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {umrahPackage.madinahHotel.rating} · {umrahPackage.madinahHotel.roomType}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-muted">
                  <MapPin className="h-3.5 w-3.5 text-brand" />
                  {umrahPackage.madinahHotel.distance}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[0.68rem] text-muted">
                  <Clock3 className="h-3.5 w-3.5 text-brand" />
                  {umrahPackage.madinahHotel.nights} nights
                </p>
              </div>
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="surface-card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-light text-brand">
                <Plane className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-brand-deep">
                Flights
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-muted">{umrahPackage.flight}</p>
            </div>
            <div className="surface-card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-light text-brand">
                <MapPin className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-brand-deep">
                Transport
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-muted">{umrahPackage.transport}</p>
            </div>
          </section>

          <section className="surface-card p-5 sm:p-7">
            <h2 className="font-display text-2xl font-semibold text-brand-deep">
              What is included
            </h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand">
                  Included services
                </p>
                <ul className="mt-3 space-y-2.5">
                  {umrahPackage.inclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[0.8rem] leading-6 text-ink/80">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-light text-brand">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted">
                  Not included
                </p>
                <ul className="mt-3 space-y-2.5">
                  {umrahPackage.exclusions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[0.8rem] leading-6 text-muted">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500">
                        <X className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
            <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700" />
            <p className="text-[0.7rem] leading-6 text-amber-900/75">
              <strong className="font-semibold">Demonstration only:</strong> hotels,
              flights, dates, inclusions, and prices are illustrative sample data. They do
              not represent a confirmed offer, availability, or contractual commitment.
            </p>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="surface-card sticky top-24 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Starting from
                </p>
                <p className="mt-1 font-display text-[2rem] font-semibold leading-none text-brand-deep">
                  {formatPkr(umrahPackage.pricePkr)}
                </p>
                <p className="mt-1 text-[0.66rem] text-muted">per person · demo price</p>
              </div>
              <span className="rounded-full bg-brand-light px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-brand">
                {umrahPackage.category}
              </span>
            </div>

            <div className="mt-5 space-y-3 border-y border-line py-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted">
                  <CalendarDays className="h-4 w-4 text-brand" />
                  Departure
                </span>
                <span className="font-semibold text-ink">
                  {formatDate(umrahPackage.departureDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted">
                  <CalendarDays className="h-4 w-4 text-brand" />
                  Return
                </span>
                <span className="font-semibold text-ink">
                  {formatDate(umrahPackage.returnDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted">
                  <Clock3 className="h-4 w-4 text-brand" />
                  Duration
                </span>
                <span className="font-semibold text-ink">
                  {umrahPackage.durationDays} days
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted">
                  <Users className="h-4 w-4 text-brand" />
                  Availability
                </span>
                <span className={umrahPackage.available ? "font-semibold text-brand" : "font-semibold text-rose-600"}>
                  {umrahPackage.available ? "Open for demo booking" : "Unavailable"}
                </span>
              </div>
            </div>

            <div className="mt-5">{bookingAction}</div>
            <p className="mt-3 text-center text-[0.62rem] leading-5 text-muted">
              No payment is collected. A booking request is saved locally for this demo.
            </p>

            <Link
              href="/contact"
              className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark"
            >
              Ask a question first
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="mt-5 rounded-xl bg-brand-mist/70 p-3.5">
              <div className="flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-brand">
                <ShieldCheck className="h-3.5 w-3.5" />
                Demo information
              </div>
              <p className="mt-1.5 text-[0.66rem] leading-5 text-muted">
                Hotel names, pricing, and availability are sample data and may change
                before a real launch.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
