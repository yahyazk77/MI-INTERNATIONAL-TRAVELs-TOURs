"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Compass,
  PackageSearch,
  Plus,
  TrendingUp,
  UsersRound,
  Wallet,
} from "lucide-react";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/feedback";
import { useData } from "@/lib/providers/data-provider";
import { getBookingStats, getRecentBookings } from "@/lib/services/booking-service";
import type { BookingStatus } from "@/lib/types";
import { cn, formatDate, formatPkr } from "@/lib/utils";

const statuses: BookingStatus[] = ["Pending", "Approved", "Completed", "Rejected"];

export default function AdminOverviewPage() {
  const { packages, bookings, customers, ready } = useData();

  if (!ready) return <LoadingState label="Loading the admin overview…" />;

  const stats = getBookingStats(bookings);
  const availablePackages = packages.filter((item) => item.available);
  const recent = getRecentBookings(bookings, 6);

  const pipelineValue = bookings.reduce((total, booking) => {
    const pkg = packages.find((item) => item.id === booking.packageId);
    return total + (pkg ? pkg.pricePkr * booking.travellers : 0);
  }, 0);

  const approvedValue = bookings
    .filter((booking) => booking.status === "Approved" || booking.status === "Completed")
    .reduce((total, booking) => {
      const pkg = packages.find((item) => item.id === booking.packageId);
      return total + (pkg ? pkg.pricePkr * booking.travellers : 0);
    }, 0);

  const packageLeaderboard = packages
    .map((pkg) => {
      const pkgBookings = bookings.filter((booking) => booking.packageId === pkg.id);
      const travellers = pkgBookings.reduce((total, booking) => total + booking.travellers, 0);
      return { pkg, bookings: pkgBookings.length, travellers };
    })
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  const maxBookings = Math.max(...packageLeaderboard.map((item) => item.bookings), 1);
  const totalStatus = Math.max(stats.total, 1);

  return (
    <div className="space-y-6 lg:space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="emerald">Dashboard · Demo</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
            Agency overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            A quick read on packages, booking requests, and the customers in this
            demonstration workspace. All figures are sample data.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <ButtonLink
            href="/admin/packages/new"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            New package
          </ButtonLink>
          <ButtonLink
            href="/admin/bookings"
            variant="outline"
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Manage bookings
          </ButtonLink>
        </div>
      </section>

      <section aria-label="Key metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total bookings"
          value={stats.total}
          hint={`${stats.travellers} travellers across all requests`}
          icon={CalendarCheck2}
          tone="emerald"
          href="/admin/bookings"
        />
        <DashboardStatCard
          label="Pending review"
          value={stats.pending}
          hint="Requests awaiting a status decision"
          icon={Clock3}
          tone="amber"
          href="/admin/bookings"
        />
        <DashboardStatCard
          label="Approved & completed"
          value={stats.approved + stats.completed}
          hint="Bookings marked ready or finished"
          icon={CheckCircle2}
          tone="sky"
          href="/admin/bookings"
        />
        <DashboardStatCard
          label="Registered customers"
          value={customers.length}
          hint={`${availablePackages.length} packages currently available`}
          icon={UsersRound}
          tone="emerald"
          href="/admin/customers"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                Recent booking requests
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                The latest sample submissions from customers.
              </p>
            </div>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-brand-mist/40 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                  <th scope="col" className="px-5 py-3 font-bold sm:px-6">
                    Customer
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Package
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Departure
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold">
                    Travellers
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-bold sm:px-6">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recent.map((booking) => (
                  <tr key={booking.id} className="transition-colors hover:bg-brand-mist/30">
                    <td className="px-5 py-3.5 sm:px-6">
                      <p className="font-semibold text-ink">{booking.customerName}</p>
                      <p className="mt-0.5 text-[0.66rem] text-muted">{booking.id}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-ink/80">
                      {booking.packageName}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted">
                      {formatDate(booking.departureDate)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted">{booking.travellers}</td>
                    <td className="px-5 py-3.5 text-right sm:px-6">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-4">
          <section className="surface-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-deep">
                  Estimated pipeline
                </h2>
                <p className="mt-0.5 text-xs text-muted">Demo pricing × travellers</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-light text-brand">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-4 font-display text-[1.9rem] font-semibold leading-none text-brand-deep">
              {formatPkr(pipelineValue)}
            </p>
            <p className="mt-1.5 text-[0.66rem] text-muted">Total value of all sample requests</p>

            <div className="mt-4 rounded-xl bg-brand-mist/70 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[0.66rem] font-semibold text-ink">
                  <TrendingUp className="h-3.5 w-3.5 text-brand" />
                  Approved value
                </span>
                <span className="text-xs font-bold text-brand-deep">{formatPkr(approvedValue)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{
                    width: `${pipelineValue > 0 ? Math.min(100, Math.round((approvedValue / pipelineValue) * 100)) : 0}%`,
                  }}
                />
              </div>
            </div>

            <p className="mt-3 text-[0.62rem] leading-5 text-muted">
              Illustrative only. No payment, invoice, or financial record is created.
            </p>
          </section>

          <section className="surface-card p-5">
            <h2 className="font-display text-lg font-semibold text-brand-deep">
              Booking status mix
            </h2>
            <ul className="mt-4 space-y-3">
              {statuses.map((status) => {
                const count =
                  status === "Pending"
                    ? stats.pending
                    : status === "Approved"
                      ? stats.approved
                      : status === "Rejected"
                        ? stats.rejected
                        : stats.completed;
                const percent = Math.round((count / totalStatus) * 100);
                return (
                  <li key={status}>
                    <div className="flex items-center justify-between gap-3 text-[0.7rem]">
                      <span className="font-medium text-ink/75">{status}</span>
                      <span className="font-semibold text-muted">
                        {count} · {percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-mist">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          status === "Approved"
                            ? "bg-brand"
                            : status === "Pending"
                              ? "bg-amber-500"
                              : status === "Rejected"
                                ? "bg-rose-500"
                                : "bg-sky-500",
                        )}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                Popular sample packages
              </h2>
              <p className="mt-0.5 text-xs text-muted">Ranked by number of demo bookings.</p>
            </div>
            <Link
              href="/admin/packages"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark"
            >
              Manage
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-5 space-y-4">
            {packageLeaderboard.map(({ pkg, bookings: bookingCount, travellers }) => (
              <li key={pkg.id} className="flex items-center gap-3">
                <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-mist">
                  <Image src={pkg.image} alt="" fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-xs font-semibold text-ink">{pkg.name}</p>
                    <p className="shrink-0 text-[0.66rem] font-semibold text-muted">
                      {bookingCount} booking{bookingCount === 1 ? "" : "s"} · {travellers} traveller
                      {travellers === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-mist">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${Math.round((bookingCount / maxBookings) * 100)}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                Catalogue health
              </h2>
              <p className="mt-0.5 text-xs text-muted">Availability snapshot across packages.</p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-light text-brand">
              <PackageSearch className="h-4 w-4" />
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line p-3.5">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                Available
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-brand-deep">
                {availablePackages.length}
              </p>
            </div>
            <div className="rounded-xl border border-line p-3.5">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                Unavailable
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-brand-deep">
                {packages.length - availablePackages.length}
              </p>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-line">
            {packages.slice(0, 4).map((pkg) => (
              <li key={pkg.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">{pkg.name}</p>
                  <p className="mt-0.5 text-[0.62rem] text-muted">
                    {pkg.durationDays} days · {formatPkr(pkg.pricePkr)}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.1em]",
                    pkg.available ? "bg-brand-light text-brand" : "bg-slate-100 text-slate-500",
                  )}
                >
                  {pkg.available ? "Live" : "Paused"}
                </span>
              </li>
            ))}
          </ul>

          <ButtonLink href="/admin/packages" variant="outline" size="sm" className="mt-4 w-full">
            <Compass className="h-3.5 w-3.5" />
            Review all packages
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
