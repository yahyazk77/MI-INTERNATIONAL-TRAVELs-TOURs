"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Compass,
  FileText,
  HeartHandshake,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge";
import { PackageCard } from "@/components/packages/package-card";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { useAuth } from "@/lib/auth/auth-provider";
import { useData } from "@/lib/providers/data-provider";
import { sortBookingsNewest } from "@/lib/services/booking-service";
import { formatDate } from "@/lib/utils";

export default function PortalDashboardPage() {
  const { user } = useAuth();
  const { bookings, packages, ready } = useData();

  if (!user) return null;
  if (!ready) return <LoadingState label="Loading your journey overview…" />;

  const myBookings = sortBookingsNewest(
    bookings.filter((booking) => booking.userId === user.id),
  );
  const pending = myBookings.filter((booking) => booking.status === "Pending");
  const approved = myBookings.filter((booking) => booking.status === "Approved");
  const availablePackages = packages.filter((item) => item.available);
  const recent = myBookings.slice(0, 3);
  const featured = availablePackages.slice(0, 3);
  const upcoming = approved[0];
  const upcomingPackage = upcoming
    ? packages.find((item) => item.id === upcoming.packageId)
    : undefined;

  return (
    <div className="space-y-6 lg:space-y-8">
      <section className="relative overflow-hidden rounded-[1.5rem] border border-brand/10 bg-brand-deep px-5 py-7 text-white sm:px-8 sm:py-9">
        <Image
          src="/images/madinah-nabawi-2.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/92 to-brand-deep/60" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Badge tone="gold" className="border-white/10 bg-white/5">
              Customer portal · Demo
            </Badge>
            <h1 className="mt-4 font-display text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
              Assalamu alaikum, {user.name.split(" ")[0]}.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">
              Your journey overview, recent requests, and next steps — all in one calm
              place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink
              href="/portal/packages"
              variant="white"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Explore packages
            </ButtonLink>
            <ButtonLink
              href="/portal/bookings"
              variant="ghost"
              className="border border-white/20 text-white hover:bg-white/10"
            >
              My bookings
            </ButtonLink>
          </div>
        </div>
      </section>

      <section aria-label="Journey statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Available journeys"
          value={availablePackages.length}
          hint="Sample Umrah packages to explore"
          icon={Compass}
          tone="emerald"
          href="/portal/packages"
        />
        <DashboardStatCard
          label="Total bookings"
          value={myBookings.length}
          hint="Sample requests in this demo"
          icon={CalendarCheck2}
          tone="sky"
          href="/portal/bookings"
        />
        <DashboardStatCard
          label="Pending requests"
          value={pending.length}
          hint="Awaiting demo agency review"
          icon={Clock3}
          tone="amber"
          href="/portal/bookings"
        />
        <DashboardStatCard
          label="Approved journeys"
          value={approved.length}
          hint="Marked approved by the demo admin"
          icon={CheckCircle2}
          tone="emerald"
          href="/portal/bookings"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-deep sm:text-2xl">
                Recent booking activity
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                Your latest sample requests and their current status.
              </p>
            </div>
            <Link
              href="/portal/bookings"
              className="shrink-0 text-xs font-semibold text-brand hover:text-brand-dark"
            >
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              className="mt-5"
              title="No bookings yet"
              description="When you submit a demo booking, it will appear here with its status and reference."
              icon={CalendarDays}
              action={
                <ButtonLink href="/portal/packages" size="sm">
                  Explore packages
                </ButtonLink>
              }
            />
          ) : (
            <div className="mt-5 divide-y divide-line">
              {recent.map((booking) => {
                const pkg = packages.find((item) => item.id === booking.packageId);
                return (
                  <div key={booking.id} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                    <div className="relative hidden h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-brand-mist sm:block">
                      {pkg ? (
                        <Image
                          src={pkg.image}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-brand">
                          <Compass className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {booking.packageName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.68rem] text-muted">
                        <span className="font-mono font-medium text-ink/60">{booking.id}</span>
                        <span className="h-1 w-1 rounded-full bg-line" />
                        <span>{booking.travellers} traveller{booking.travellers === 1 ? "" : "s"}</span>
                        <span className="h-1 w-1 rounded-full bg-line" />
                        <span>Submitted {formatDate(booking.submittedAt)}</span>
                      </div>
                    </div>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-mist/70 px-3.5 py-2.5 text-[0.68rem] text-muted">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand" />
            Demo bookings are stored locally in this browser. They are not sent to the
            agency.
          </div>
        </section>

        <div className="space-y-4">
          {upcoming && upcomingPackage ? (
            <section className="surface-card overflow-hidden">
              <div className="relative h-32">
                <Image
                  src={upcomingPackage.image}
                  alt=""
                  fill
                  sizes="400px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/80 to-transparent" />
                <div className="absolute inset-x-4 bottom-3">
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-gold">
                    Upcoming approved journey
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    {upcoming.packageName}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4">
                <div>
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    Departure
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink">
                    {formatDate(upcoming.departureDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    Travellers
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink">
                    {upcoming.travellers}
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <section className="surface-card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-light text-brand">
                <Sparkles className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold text-brand-deep">
                Ready when you are
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-muted">
                Browse the sample catalogue and submit a booking request to see the full
                journey flow.
              </p>
              <ButtonLink
                href="/portal/packages"
                size="sm"
                className="mt-4"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Find your journey
              </ButtonLink>
            </section>
          )}

          <section className="surface-card p-5">
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-4.5 w-4.5 text-brand" />
              <h2 className="font-display text-lg font-semibold text-brand-deep">
                A little help goes a long way
              </h2>
            </div>
            <p className="mt-2 text-xs leading-6 text-muted">
              Questions about dates, hotels, or travelling with family? Start with a
              conversation.
            </p>
            <Link
              href="/contact"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark"
            >
              Contact the team
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section className="rounded-2xl border border-dashed border-brand/20 bg-brand-light/60 p-5">
            <div className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-brand">
              <FileText className="h-3.5 w-3.5" />
              Demo privacy note
            </div>
            <p className="mt-2 text-[0.7rem] leading-6 text-muted">
              CNIC and passport values are kept in memory only for the active demo session
              and are never saved to browser storage.
            </p>
          </section>
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-brand-deep">
              Journeys to consider
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              A small selection from the demonstration catalogue.
            </p>
          </div>
          <Link
            href="/portal/packages"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark"
          >
            All packages
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((item, index) => (
            <PackageCard key={item.id} umrahPackage={item} priority={index === 0} />
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: Plane,
            title: "Flights & transfers",
            text: "Sample airport, intercity, and Ziyarah transport details are included with each package.",
          },
          {
            icon: CalendarDays,
            title: "Flexible planning",
            text: "Pick a departure date in the booking form, then review your summary before submission.",
          },
          {
            icon: Compass,
            title: "Everything in one place",
            text: "Track all your demo booking statuses from the My Bookings page.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-line bg-white p-4">
            <item.icon className="h-4.5 w-4.5 text-brand" />
            <p className="mt-3 text-sm font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-[0.72rem] leading-6 text-muted">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
