"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  CalendarCheck2,
  CalendarDays,
  Compass,
  Eye,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { useAuth } from "@/lib/auth/auth-provider";
import { useData } from "@/lib/providers/data-provider";
import { filterBookings, sortBookingsNewest } from "@/lib/services/booking-service";
import type { BookingStatus } from "@/lib/types";
import { cn, formatDate, formatPkr } from "@/lib/utils";

const statuses: Array<BookingStatus | "All"> = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
];

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { bookings, packages, ready } = useData();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<BookingStatus | "All">("All");
  const [viewId, setViewId] = useState<string | null>(null);

  const myBookings = useMemo(
    () =>
      sortBookingsNewest(
        bookings.filter((booking) => (user ? booking.userId === user.id : false)),
      ),
    [bookings, user],
  );

  const filtered = useMemo(
    () => filterBookings(myBookings, { query, status }),
    [myBookings, query, status],
  );

  const selected = myBookings.find((booking) => booking.id === viewId) ?? null;
  const selectedPackage = selected
    ? packages.find((item) => item.id === selected.packageId)
    : undefined;

  if (!ready) return <LoadingState label="Loading your bookings…" />;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="emerald">My bookings · Demo</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
            My Bookings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            Track every demonstration request you have submitted, from pending review to
            completion.
          </p>
        </div>
        <ButtonLink href="/portal/packages" rightIcon={<Compass className="h-4 w-4" />}>
          Book another journey
        </ButtonLink>
      </section>

      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <label htmlFor="booking-search" className="sr-only">
              Search your bookings
            </label>
            <input
              id="booking-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by booking ID or package…"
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
            <strong className="font-semibold text-ink">{filtered.length}</strong> of{" "}
            {myBookings.length} bookings
          </p>
        </div>

        <div
          className="chip-rail mt-4"
          role="group"
          aria-label="Filter bookings by status"
        >
          {statuses.map((item) => {
            const count =
              item === "All"
                ? myBookings.length
                : myBookings.filter((booking) => booking.status === item).length;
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
          title={myBookings.length === 0 ? "No bookings yet" : "No matching bookings"}
          description={
            myBookings.length === 0
              ? "Submit your first demonstration booking and its status will appear here."
              : "Try another status filter or clear your search to see more bookings."
          }
          icon={CalendarCheck2}
          action={
            myBookings.length === 0 ? (
              <ButtonLink href="/portal/packages">Explore packages</ButtonLink>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus("All");
                }}
                className="text-sm font-semibold text-brand hover:text-brand-dark"
              >
                Clear all filters
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const pkg = packages.find((item) => item.id === booking.packageId);
            return (
              <article
                key={booking.id}
                className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-brand-mist sm:h-20 sm:w-24">
                  {pkg ? (
                    <Image
                      src={pkg.image}
                      alt={`${booking.packageName} package`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-brand">
                      <Compass className="h-5 w-5" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[0.68rem] font-semibold text-muted">
                      {booking.id}
                    </span>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-brand-deep">
                    {booking.packageName}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.7rem] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-brand" />
                      Departure {formatDate(booking.departureDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-brand" />
                      {booking.travellers} traveller{booking.travellers === 1 ? "" : "s"}
                    </span>
                    <span>Submitted {formatDate(booking.submittedAt)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-line pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  {pkg ? (
                    <div className="text-left sm:text-right">
                      <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                        Estimated
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-brand-deep">
                        {formatPkr(pkg.pricePkr * booking.travellers)}
                      </p>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setViewId(booking.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-light px-3 py-2 text-[0.72rem] font-bold text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-white p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <p className="text-[0.68rem] leading-6 text-muted">
          Demo bookings are stored locally in this browser. They are not submitted to the
          agency, and CNIC/passport values are never persisted.
        </p>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setViewId(null)}
        title={selected ? `Booking ${selected.id}` : "Booking details"}
        description="Demonstration booking record — not a confirmed travel reservation."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setViewId(null)}
              className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-mist"
            >
              Close
            </button>
            <ButtonLink href="/contact">Ask about this trip</ButtonLink>
          </>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-brand-mist/40 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Package
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-brand-deep">
                  {selected.packageName}
                </p>
              </div>
              <BookingStatusBadge status={selected.status} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Departure date", formatDate(selected.departureDate)],
                ["Travellers", String(selected.travellers)],
                ["Submitted", formatDate(selected.submittedAt)],
                ["Booking status", selected.status],
                ["Contact email", selected.email],
                ["Contact phone", selected.phone],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line px-3.5 py-2.5">
                  <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-xs font-semibold text-ink">{value}</p>
                </div>
              ))}
            </div>

            {selectedPackage ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-brand">
                    Makkah hotel
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink">
                    {selectedPackage.makkahHotel.name}
                  </p>
                  <p className="mt-0.5 text-[0.66rem] text-muted">
                    {selectedPackage.makkahHotel.nights} nights · {selectedPackage.makkahHotel.rating}
                  </p>
                </div>
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-brand">
                    Madinah hotel
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink">
                    {selectedPackage.madinahHotel.name}
                  </p>
                  <p className="mt-0.5 text-[0.66rem] text-muted">
                    {selectedPackage.madinahHotel.nights} nights · {selectedPackage.madinahHotel.rating}
                  </p>
                </div>
              </div>
            ) : null}

            {selected.notes ? (
              <div>
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Additional notes
                </p>
                <p className="mt-1.5 rounded-xl bg-brand-mist/50 p-3 text-xs leading-6 text-ink/80">
                  {selected.notes}
                </p>
              </div>
            ) : null}

            <div className="rounded-xl bg-amber-50/70 p-3.5 text-[0.68rem] leading-6 text-amber-900/75">
              <strong className="font-semibold">Status note:</strong>{" "}
              {selected.status === "Pending"
                ? "This demo request is awaiting review by the demonstration admin."
                : selected.status === "Approved"
                  ? "The demonstration admin has marked this request as approved."
                  : selected.status === "Rejected"
                    ? "The demonstration admin has marked this request as rejected."
                    : "This demonstration journey is marked as completed."}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-brand-mist/60 p-3.5">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <p className="text-[0.65rem] leading-5 text-muted">
                CNIC and passport details are not retained after the demo session and are
                never stored in localStorage.
              </p>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
