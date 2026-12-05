"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck2,
  Eye,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  UserRoundCheck,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge";
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { useData } from "@/lib/providers/data-provider";
import { formatDate, formatPkr, initials } from "@/lib/utils";

export default function AdminCustomersPage() {
  const { customers, bookings, packages, ready } = useData();
  const [query, setQuery] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = [...customers].sort(
      (a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime(),
    );
    if (!term) return list;
    return list.filter((customer) =>
      [customer.name, customer.email, customer.phone ?? ""].join(" ").toLowerCase().includes(term),
    );
  }, [customers, query]);

  const selected = customers.find((customer) => customer.id === viewId) ?? null;
  const selectedBookings = selected
    ? bookings.filter(
        (booking) =>
          booking.userId === selected.id ||
          booking.email.toLowerCase() === selected.email.toLowerCase(),
      )
    : [];

  const selectedValue = selectedBookings.reduce((total, booking) => {
    const pkg = packages.find((item) => item.id === booking.packageId);
    return total + (pkg ? pkg.pricePkr * booking.travellers : 0);
  }, 0);

  const totalTravellers = bookings.reduce((total, booking) => total + booking.travellers, 0);
  const thisYear = customers.reduce((latest, customer) => {
    const year = new Date(customer.registeredAt).getFullYear();
    return Number.isFinite(year) && year > latest ? year : latest;
  }, 0);
  const joinedThisYear = customers.filter(
    (customer) => new Date(customer.registeredAt).getFullYear() === thisYear,
  ).length;
  const withBookings = customers.filter((customer) =>
    bookings.some(
      (booking) =>
        booking.userId === customer.id ||
        booking.email.toLowerCase() === customer.email.toLowerCase(),
    ),
  ).length;

  if (!ready) return <LoadingState label="Loading customer records…" />;

  return (
    <div className="space-y-5">
      <section>
        <Badge tone="emerald">Customers · Demo</Badge>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
          Customer records
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          View registered demonstration customers and their booking activity. Identity
          documents are deliberately excluded from this view.
        </p>
      </section>

      <section aria-label="Customer statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Customers"
          value={customers.length}
          hint={`${joinedThisYear} joined in ${thisYear}`}
          icon={UsersRound}
          tone="emerald"
        />
        <DashboardStatCard
          label="With bookings"
          value={withBookings}
          hint="Customers who submitted a demo request"
          icon={UserRoundCheck}
          tone="sky"
        />
        <DashboardStatCard
          label="Travellers"
          value={totalTravellers}
          hint="Across every demonstration request"
          icon={CalendarCheck2}
          tone="amber"
        />
        <DashboardStatCard
          label="Booking value"
          value={formatPkr(
            bookings.reduce((total, booking) => {
              const pkg = packages.find((item) => item.id === booking.packageId);
              return total + (pkg ? pkg.pricePkr * booking.travellers : 0);
            }, 0),
          )}
          hint="Estimated demo value only"
          icon={Wallet}
          tone="slate"
        />
      </section>

      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <label htmlFor="customer-search" className="sr-only">
              Search customers
            </label>
            <input
              id="customer-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, email, or phone…"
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
            {customers.length} customers
          </p>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Try a different name, email, or phone search."
          icon={UsersRound}
          action={
            <Button variant="outline" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      ) : (
        <>
          <section className="surface-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-brand-mist/40 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    <th scope="col" className="px-5 py-3 font-bold">
                      Customer
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      Contact
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      Registered
                    </th>
                    <th scope="col" className="px-4 py-3 font-bold">
                      Bookings
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-bold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((customer) => {
                    const customerBookings = bookings.filter(
                      (booking) =>
                        booking.userId === customer.id ||
                        booking.email.toLowerCase() === customer.email.toLowerCase(),
                    );
                    return (
                      <tr key={customer.id} className="transition-colors hover:bg-brand-mist/30">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-light text-[0.62rem] font-bold text-brand">
                              {initials(customer.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-ink">
                                {customer.name}
                              </p>
                              <p className="mt-0.5 text-[0.62rem] text-muted">
                                {customer.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs text-ink/80">{customer.email}</p>
                          <p className="mt-0.5 text-[0.62rem] text-muted">
                            {customer.phone ?? "No phone recorded"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted">
                          {formatDate(customer.registeredAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-mist px-2.5 py-1 text-[0.66rem] font-semibold text-brand-deep">
                            {customerBookings.length}
                            <span className="font-normal text-muted">requests</span>
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setViewId(customer.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[0.66rem] font-semibold text-ink transition-colors hover:bg-brand-mist"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="space-y-3 md:hidden">
            {filtered.map((customer) => {
              const count = bookings.filter(
                (booking) =>
                  booking.userId === customer.id ||
                  booking.email.toLowerCase() === customer.email.toLowerCase(),
              ).length;
              return (
                <article key={customer.id} className="surface-card p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-light text-[0.68rem] font-bold text-brand">
                      {initials(customer.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{customer.name}</p>
                      <p className="truncate text-[0.66rem] text-muted">{customer.email}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-brand-mist px-2 py-0.5 text-[0.62rem] font-semibold text-brand-deep">
                      {count} booking{count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                    <span className="text-[0.62rem] text-muted">
                      Joined {formatDate(customer.registeredAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewId(customer.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-light px-3 py-1.5 text-[0.68rem] font-bold text-brand transition-colors hover:bg-brand hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-white p-4 text-[0.68rem] leading-6 text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        For privacy, this demonstration customer view never shows or requests CNIC or passport
        numbers. Only name, email, phone, registration date, and booking summaries are displayed.
      </p>

      <Modal
        open={Boolean(selected)}
        onClose={() => setViewId(null)}
        title={selected ? selected.name : "Customer details"}
        description="Demonstration customer summary and booking history."
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setViewId(null)}>
            Close
          </Button>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-4 rounded-xl border border-line bg-brand-mist/40 p-4 sm:flex-row sm:items-center">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-base font-bold text-white">
                {initials(selected.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl font-semibold text-brand-deep">
                  {selected.name}
                </p>
                <p className="mt-0.5 break-all text-xs text-muted">{selected.email}</p>
                <p className="mt-0.5 text-[0.66rem] text-muted">
                  Registered {formatDate(selected.registeredAt)} · {selected.id}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center sm:text-right">
                <div className="rounded-lg bg-white px-3 py-2">
                  <p className="font-display text-lg font-semibold text-brand-deep">
                    {selectedBookings.length}
                  </p>
                  <p className="text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-muted">
                    Bookings
                  </p>
                </div>
                <div className="rounded-lg bg-white px-3 py-2">
                  <p className="font-display text-lg font-semibold text-brand-deep">
                    {formatPkr(selectedValue).replace("PKR ", "")}
                  </p>
                  <p className="text-[0.56rem] font-semibold uppercase tracking-[0.1em] text-muted">
                    PKR value
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line p-3.5">
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Contact
                </p>
                <ul className="mt-2 space-y-1.5 text-[0.7rem] text-ink/80">
                  <li className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-brand" />
                    <span className="break-all">{selected.email}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-brand" />
                    {selected.phone ?? "No phone recorded"}
                  </li>
                </ul>
              </div>
              <div className="rounded-xl border border-line p-3.5">
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Documents
                </p>
                <p className="mt-2 text-[0.68rem] leading-5 text-muted">
                  CNIC and passport details are not collected, stored, or displayed in this
                  admin view.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Booking history
                </p>
                <span className="text-[0.62rem] text-muted">
                  {selectedBookings.length} request
                  {selectedBookings.length === 1 ? "" : "s"}
                </span>
              </div>

              {selectedBookings.length === 0 ? (
                <p className="mt-2 rounded-xl bg-brand-mist/60 px-3.5 py-4 text-xs leading-6 text-muted">
                  This customer has not submitted a demonstration booking yet.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                  {selectedBookings.map((booking) => (
                    <li
                      key={booking.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink">{booking.packageName}</p>
                        <p className="mt-0.5 font-mono text-[0.62rem] text-muted">
                          {booking.id} · {formatDate(booking.departureDate)}
                        </p>
                      </div>
                      <BookingStatusBadge status={booking.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-brand-mist/60 p-3.5 text-[0.66rem] leading-5 text-muted">
              <strong className="font-semibold text-ink">Demo note:</strong> Customer accounts
              and profiles are sample data. Newly created accounts exist only for the current
              browser session.
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
