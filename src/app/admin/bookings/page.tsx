"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { useData } from "@/lib/providers/data-provider";
import {
  filterBookings,
  getBookingStats,
  sortBookingsNewest,
} from "@/lib/services/booking-service";
import type { BookingStatus } from "@/lib/types";
import { cn, formatDate, formatPkr } from "@/lib/utils";

const statuses: Array<BookingStatus | "All"> = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
];

const statusOptions: BookingStatus[] = ["Pending", "Approved", "Rejected", "Completed"];

export default function AdminBookingsPage() {
  const { bookings, packages, ready, updateBookingStatus } = useData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<BookingStatus | "All">("All");
  const [viewId, setViewId] = useState<string | null>(null);

  const stats = getBookingStats(bookings);
  const newest = useMemo(() => sortBookingsNewest(bookings), [bookings]);
  const filtered = useMemo(
    () => filterBookings(newest, { query, status }),
    [newest, query, status],
  );

  const selected = bookings.find((booking) => booking.id === viewId) ?? null;
  const selectedPackage = selected
    ? packages.find((item) => item.id === selected.packageId)
    : undefined;

  if (!ready) return <LoadingState label="Loading booking requests…" />;

  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="emerald">Bookings · Demo</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
            Booking requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            Review demonstration requests and update their status. Customers see status changes
            in their portal immediately.
          </p>
        </div>
        <ButtonLink href="/admin/packages" variant="outline">
          Manage packages
        </ButtonLink>
      </section>

      <section aria-label="Booking statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="All requests"
          value={stats.total}
          hint={`${stats.travellers} travellers in total`}
          icon={CalendarCheck2}
          tone="emerald"
        />
        <DashboardStatCard
          label="Pending"
          value={stats.pending}
          hint="Awaiting a status decision"
          icon={Clock3}
          tone="amber"
        />
        <DashboardStatCard
          label="Approved"
          value={stats.approved}
          hint="Ready for the demo journey"
          icon={CheckCircle2}
          tone="sky"
        />
        <DashboardStatCard
          label="Completed"
          value={stats.completed}
          hint={`${stats.rejected} rejected in this demo`}
          icon={Check}
          tone="slate"
        />
      </section>

      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <label htmlFor="admin-booking-search" className="sr-only">
              Search bookings
            </label>
            <input
              id="admin-booking-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by ID, customer, email, or package…"
              className="field-input pl-10 pr-10"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-brand-light hover:text-brand"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <p className="text-xs text-muted">
            Showing <strong className="font-semibold text-ink">{filtered.length}</strong> of{" "}
            {bookings.length} requests
          </p>
        </div>

        <div
          className="chip-rail mt-4"
          role="group"
          aria-label="Filter bookings by status"
        >
          {statuses.map((item) => {
            const count =
              item === "All" ? bookings.length : bookings.filter((b) => b.status === item).length;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={status === item}
                onClick={() => setStatus(item)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[0.72rem] font-semibold transition-all",
                  status === item
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-white text-ink/65 hover:border-brand/30 hover:bg-brand-mist hover:text-brand",
                )}
              >
                {item}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[0.6rem] font-bold",
                    status === item ? "bg-white/15 text-white" : "bg-brand-mist text-brand",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="No booking requests match"
          description="Try a different status or clear the search to see all demonstration requests."
          icon={CalendarCheck2}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("All");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <>
          <section className="surface-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[58rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-brand-mist/40 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    <th scope="col" className="px-5 py-3 font-bold">
                      Booking
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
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
                    <th scope="col" className="px-4 py-3 font-bold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-bold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((booking) => (
                    <tr key={booking.id} className="transition-colors hover:bg-brand-mist/30">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-[0.7rem] font-semibold text-ink">
                          {booking.id}
                        </p>
                        <p className="mt-0.5 text-[0.62rem] text-muted">
                          {formatDate(booking.submittedAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-ink">{booking.customerName}</p>
                        <p className="mt-0.5 truncate text-[0.62rem] text-muted">{booking.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink/80">{booking.packageName}</td>
                      <td className="px-4 py-3.5 text-xs text-muted">
                        {formatDate(booking.departureDate)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">{booking.travellers}</td>
                      <td className="px-4 py-3.5">
                        <BookingStatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setViewId(booking.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[0.66rem] font-semibold text-ink transition-colors hover:bg-brand-mist"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="space-y-3 md:hidden">
            {filtered.map((booking) => (
              <article key={booking.id} className="surface-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[0.68rem] font-semibold text-muted">
                      {booking.id}
                    </p>
                    <h2 className="mt-1 font-display text-lg font-semibold text-brand-deep">
                      {booking.packageName}
                    </h2>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <p className="mt-2 text-xs font-semibold text-ink">{booking.customerName}</p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.66rem] text-muted">
                  <span>{booking.email}</span>
                  <span>·</span>
                  <span>{booking.travellers} travellers</span>
                  <span>·</span>
                  <span>{formatDate(booking.departureDate)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                  <span className="text-[0.62rem] text-muted">
                    Submitted {formatDate(booking.submittedAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewId(booking.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-light px-3 py-1.5 text-[0.68rem] font-bold text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Review
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-white p-4 text-[0.68rem] leading-6 text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        Booking records never include CNIC or passport values. Sensitive document fields exist
        only in the active booking form session and are never persisted or shown here.
      </p>

      <Modal
        open={Boolean(selected)}
        onClose={() => setViewId(null)}
        title={selected ? `Booking ${selected.id}` : "Booking details"}
        description="Review the request and update its demonstration status."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setViewId(null)}>
              Close
            </Button>
            {selected ? (
              <ButtonLink href={`/portal/packages/${selected.packageId}`}>
                View package
              </ButtonLink>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-brand-mist/40 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Customer
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-brand-deep">
                  {selected.customerName}
                </p>
                <p className="mt-0.5 text-xs text-muted">{selected.email}</p>
              </div>
              <BookingStatusBadge status={selected.status} />
            </div>

            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                Update status
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {statusOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => updateBookingStatus(selected.id, option)}
                    aria-pressed={selected.status === option}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-[0.7rem] font-semibold transition-colors",
                      selected.status === option
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-ink/70 hover:border-brand/30 hover:bg-brand-mist",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[0.62rem] leading-5 text-muted">
                Status changes save instantly to this browser&rsquo;s demo store and are visible
                in the customer portal.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Package", selected.packageName],
                ["Departure date", formatDate(selected.departureDate)],
                ["Travellers", String(selected.travellers)],
                ["Submitted", formatDate(selected.submittedAt)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line px-3.5 py-2.5">
                  <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                    {label}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line p-3.5">
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-brand">
                  Contact
                </p>
                <ul className="mt-2 space-y-1.5 text-[0.7rem] text-ink/80">
                  <li className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-brand" />
                    <span className="break-all">{selected.email}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-brand" />
                    {selected.phone}
                  </li>
                  <li className="flex items-center gap-2">
                    <MessageCircle className="h-3.5 w-3.5 text-brand" />
                    {selected.whatsapp}
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-line p-3.5">
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-brand">
                  {selectedPackage ? "Package snapshot" : "Package removed"}
                </p>
                {selectedPackage ? (
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md bg-brand-mist">
                      <Image
                        src={selectedPackage.image}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[0.7rem] font-semibold text-ink">
                        {selectedPackage.name}
                      </p>
                      <p className="mt-0.5 text-[0.62rem] text-muted">
                        {selectedPackage.durationDays} days ·{" "}
                        {formatPkr(selectedPackage.pricePkr)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-[0.68rem] leading-5 text-muted">
                    This package was removed from the demo catalogue, but the booking record is
                    preserved.
                  </p>
                )}
              </div>
            </div>

            {selected.notes ? (
              <div>
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Customer notes
                </p>
                <p className="mt-1.5 rounded-xl bg-brand-mist/60 p-3 text-xs leading-6 text-ink/80">
                  {selected.notes}
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-brand-mist/50 p-3.5 text-[0.66rem] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                {selected.departureDate ? "Departure date captured" : "No departure date"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-brand" />
                {selected.travellers} traveller
                {selected.travellers === 1 ? "" : "s"}
              </span>
              <Link
                href="/admin/customers"
                className="ml-auto inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-dark"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Customer records
              </Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
