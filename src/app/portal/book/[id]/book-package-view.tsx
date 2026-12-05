"use client";

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BookingForm } from "@/components/booking/booking-form";
import { ButtonLink } from "@/components/ui/button";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { useData } from "@/lib/providers/data-provider";

export function BookPackageView({ id }: { id: string }) {
  const { packages, ready } = useData();
  const umrahPackage = packages.find((item) => item.id === id);

  if (!ready) return <LoadingState label="Preparing your booking form…" />;

  if (!umrahPackage) {
    return (
      <EmptyState
        title="Package not found"
        description="This demonstration package is no longer available. Please choose another journey."
        icon={Compass}
        action={<ButtonLink href="/portal/packages">Browse packages</ButtonLink>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/portal/packages/${umrahPackage.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to package details
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
          Complete your booking
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          This is a demonstration booking flow. Your details stay in this browser, and
          sensitive documents are never written to localStorage.
        </p>
      </div>

      {!umrahPackage.available ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-700">
          This package has been marked unavailable by the demo admin. You can still review
          the form, but a booking request cannot be created.
        </div>
      ) : null}

      <BookingForm umrahPackage={umrahPackage} />
    </div>
  );
}
