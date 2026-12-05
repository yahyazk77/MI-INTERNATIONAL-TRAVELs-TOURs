"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  Eye,
  Pause,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { useData } from "@/lib/providers/data-provider";
import { filterPackages } from "@/lib/services/package-service";
import { PACKAGE_CATEGORIES } from "@/lib/data/packages";
import type { PackageCategory, UmrahPackage } from "@/lib/types";
import { cn, formatDate, formatPkr } from "@/lib/utils";

export default function AdminPackagesPage() {
  const { packages, bookings, ready, deletePackage, togglePackage } = useData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PackageCategory | "All">("All");
  const [deleteTarget, setDeleteTarget] = useState<UmrahPackage | null>(null);

  const filtered = useMemo(
    () => filterPackages(packages, { query, category }),
    [packages, query, category],
  );

  const deleteBookingCount = deleteTarget
    ? bookings.filter((booking) => booking.packageId === deleteTarget.id).length
    : 0;

  if (!ready) return <LoadingState label="Loading the package catalogue…" />;

  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="emerald">Packages · Demo</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
            Package management
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            Create, edit, pause, or remove demonstration packages. Changes appear in the
            customer portal immediately during this browser session.
          </p>
        </div>
        <ButtonLink href="/admin/packages/new" leftIcon={<Plus className="h-4 w-4" />}>
          Add package
        </ButtonLink>
      </section>

      <section className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <label htmlFor="admin-package-search" className="sr-only">
              Search packages
            </label>
            <input
              id="admin-package-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or hotel…"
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
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-full bg-brand-light px-2.5 py-1 font-semibold text-brand">
              {packages.filter((pkg) => pkg.available).length} available
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">
              {packages.filter((pkg) => !pkg.available).length} paused
            </span>
            <span className="ml-1">
              Showing <strong className="font-semibold text-ink">{filtered.length}</strong> of{" "}
              {packages.length}
            </span>
          </div>
        </div>

        <div
          className="chip-rail mt-4"
          role="group"
          aria-label="Filter packages by category"
        >
          {PACKAGE_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-[0.72rem] font-semibold transition-all",
                category === item
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-ink/65 hover:border-brand/30 hover:bg-brand-mist hover:text-brand",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="No packages match your filters"
          description="Try another category or clear your search to see the demo catalogue."
          icon={Plus}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((pkg) => {
            const bookingCount = bookings.filter((booking) => booking.packageId === pkg.id).length;
            return (
              <article
                key={pkg.id}
                className={cn(
                  "surface-card overflow-hidden transition-shadow hover:shadow-[0_24px_55px_-40px_rgba(6,61,45,0.45)]",
                  !pkg.available && "border-dashed",
                )}
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-40 w-full shrink-0 bg-brand-mist sm:h-auto sm:w-44">
                    <Image
                      src={pkg.image}
                      alt={`${pkg.name} package`}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover"
                    />
                    <span
                      className={cn(
                        "absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-white shadow-sm",
                        pkg.available ? "bg-emerald-600/95" : "bg-slate-600/95",
                      )}
                    >
                      {pkg.available ? (
                        <Check className="h-2.5 w-2.5" />
                      ) : (
                        <Pause className="h-2.5 w-2.5" />
                      )}
                      {pkg.available ? "Available" : "Paused"}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold-deep">
                        {pkg.category}
                      </p>
                      <p className="font-display text-base font-semibold text-brand-deep">
                        {formatPkr(pkg.pricePkr)}
                      </p>
                    </div>
                    <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-brand-deep">
                      {pkg.name}
                    </h2>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[0.66rem] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3 text-brand" />
                        {formatDate(pkg.departureDate)}
                      </span>
                      <span>{pkg.durationDays} days</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-brand" />
                        {bookingCount} booking{bookingCount === 1 ? "" : "s"}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-[0.72rem] leading-5 text-muted">
                      {pkg.shortDescription || "No short description provided."}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      <Link
                        href={`/admin/packages/${pkg.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-[0.68rem] font-semibold text-white transition-colors hover:bg-brand-dark"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <Link
                        href={`/portal/packages/${pkg.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[0.68rem] font-semibold text-ink transition-colors hover:bg-brand-mist"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => togglePackage(pkg.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[0.68rem] font-semibold text-ink transition-colors hover:bg-brand-mist"
                      >
                        {pkg.available ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Activate
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(pkg)}
                        aria-label={`Delete ${pkg.name}`}
                        className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="rounded-2xl border border-line bg-white px-4 py-3 text-[0.68rem] leading-6 text-muted">
        Admin changes are demonstration-only and saved to this browser&rsquo;s local storage.
        Removing a package does not remove existing booking records, which keep the package
        name captured at submission.
      </p>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        tone="danger"
        title="Delete this package?"
        confirmLabel="Delete package"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” (${deleteTarget.category} · ${formatPkr(
                deleteTarget.pricePkr,
              )}) will be removed from the demonstration catalogue. ${
                deleteBookingCount > 0
                  ? `${deleteBookingCount} existing demo booking${
                      deleteBookingCount === 1 ? "" : "s"
                    } will keep the package name captured at submission.`
                  : "This package has no demo bookings attached."
              } This cannot be undone.`
            : ""
        }
        onConfirm={() => {
          if (deleteTarget) deletePackage(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
