"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  LockKeyhole,
  Mail,
  Phone,
  Plane,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormInput, FormTextarea } from "@/components/ui/form-fields";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth/auth-provider";
import { useData } from "@/lib/providers/data-provider";
import type { Booking, UmrahPackage } from "@/lib/types";
import { formatDate, formatPkr } from "@/lib/utils";

const phonePattern = /^\+?[0-9][0-9()\s-]{8,19}$/;
const cnicPattern = /^\d{5}-?\d{7}-?\d$/;
const passportPattern = /^[A-Za-z0-9]{6,15}$/;

const bookingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "Please keep your name under 80 characters."),
  email: z.string().trim().min(1, "Please enter your email.").email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(phonePattern, "Enter a valid mobile number (e.g. +92 300 1234567)."),
  whatsapp: z
    .string()
    .trim()
    .regex(phonePattern, "Enter a valid WhatsApp number (e.g. +92 300 1234567)."),
  cnic: z
    .string()
    .trim()
    .regex(cnicPattern, "Use the format 12345-1234567-1."),
  passport: z
    .string()
    .trim()
    .regex(passportPattern, "Use 6–15 letters or numbers."),
  travellers: z
    .number({ message: "Enter the number of travellers." })
    .int("Use a whole number.")
    .min(1, "At least one traveller is required.")
    .max(20, "For groups above 20, please contact the team."),
  departureDate: z
    .string()
    .min(1, "Please choose a departure date.")
    .refine(
      (value) => new Date(`${value}T00:00:00`).getTime() >= new Date().setHours(0, 0, 0, 0),
      "Choose today or a future date.",
    ),
  notes: z
    .string()
    .max(1000, "Please keep notes under 1,000 characters.")
    .optional()
    .or(z.literal("")),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

function maskDocument(value: string, visible = 4): string {
  if (!value) return "Not provided";
  const clean = value.replace(/[^A-Za-z0-9]/g, "");
  const tail = clean.slice(-visible);
  return `${"•".repeat(Math.max(clean.length - visible, 3))}${tail}`;
}

export function BookingForm({ umrahPackage }: { umrahPackage: UmrahPackage }) {
  const router = useRouter();
  const { user } = useAuth();
  const { createBooking } = useData();
  const [review, setReview] = useState<BookingFormValues | null>(null);
  const [successBooking, setSuccessBooking] = useState<Booking | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      fullName: user?.name ?? "",
      email: user?.email ?? "",
      phone: "",
      whatsapp: "",
      cnic: "",
      passport: "",
      travellers: 1,
      departureDate: umrahPackage.departureDate,
      notes: "",
    },
  });

  const watchedTravellers = useWatch({ control, name: "travellers" });
  const travellers = Number.isFinite(Number(watchedTravellers))
    ? Math.max(1, Number(watchedTravellers))
    : 1;
  const estimatedTotal = umrahPackage.pricePkr * travellers;

  function onSubmit(values: BookingFormValues) {
    setSubmitError(null);
    setReview(values);
  }

  async function confirmBooking() {
    if (!review || !user) return;
    setSubmitError(null);
    setReviewLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const booking = createBooking({
        userId: user.id,
        customerName: review.fullName,
        email: review.email,
        phone: review.phone,
        whatsapp: review.whatsapp,
        cnic: review.cnic,
        passport: review.passport,
        travellers: review.travellers,
        packageId: umrahPackage.id,
        departureDate: review.departureDate,
        notes: review.notes,
      });
      setReview(null);
      setSuccessBooking(booking);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "We could not create the demo booking.",
      );
    } finally {
      setReviewLoading(false);
    }
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-[0.68rem] font-bold text-white">
                01
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-deep">
                  Traveller details
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-muted">
                  The primary contact for this booking request.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Full name"
                placeholder="As written on your passport"
                autoComplete="name"
                leadingIcon={<UserRound className="h-4 w-4" />}
                error={errors.fullName?.message}
                containerClassName="sm:col-span-2"
                {...register("fullName")}
              />
              <FormInput
                label="Email address"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                leadingIcon={<Mail className="h-4 w-4" />}
                error={errors.email?.message}
                {...register("email")}
              />
              <FormInput
                label="Mobile number"
                type="tel"
                placeholder="+92 300 1234567"
                autoComplete="tel"
                leadingIcon={<Phone className="h-4 w-4" />}
                error={errors.phone?.message}
                {...register("phone")}
              />
              <FormInput
                label="WhatsApp number"
                type="tel"
                placeholder="+92 300 1234567"
                hint="Include the country code where possible."
                leadingIcon={<Phone className="h-4 w-4" />}
                error={errors.whatsapp?.message}
                {...register("whatsapp")}
              />
            </div>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-[0.68rem] font-bold text-white">
                02
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-deep">
                  Document &amp; group details
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-muted">
                  Document values are held in memory only for this demo session.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <FormInput
                label="CNIC number"
                placeholder="12345-1234567-1"
                inputMode="numeric"
                leadingIcon={<FileText className="h-4 w-4" />}
                hint="Never written to browser storage."
                error={errors.cnic?.message}
                {...register("cnic")}
              />
              <FormInput
                label="Passport number"
                placeholder="AB1234567"
                autoCapitalize="characters"
                leadingIcon={<FileText className="h-4 w-4" />}
                hint="Never written to browser storage."
                error={errors.passport?.message}
                {...register("passport")}
              />
              <FormInput
                label="Number of travellers"
                type="number"
                min={1}
                max={20}
                inputMode="numeric"
                leadingIcon={<Users className="h-4 w-4" />}
                error={errors.travellers?.message}
                {...register("travellers", { valueAsNumber: true })}
              />
              <FormInput
                label="Departure date"
                type="date"
                leadingIcon={<CalendarDays className="h-4 w-4" />}
                error={errors.departureDate?.message}
                {...register("departureDate")}
              />
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-brand/20 bg-brand-light/50 px-4 py-3">
              <div className="flex items-start gap-2.5">
                <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                <p className="text-[0.68rem] leading-5 text-muted">
                  <strong className="font-semibold text-ink">Privacy in this demo:</strong>{" "}
                  CNIC and passport numbers are used only to demonstrate the form. They are
                  not included in localStorage or sent anywhere.
                </p>
              </div>
            </div>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-[0.68rem] font-bold text-white">
                03
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-deep">
                  Anything we should know?
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-muted">
                  Optional notes about room preferences, accessibility, or group needs.
                </p>
              </div>
            </div>
            <div className="mt-5">
              <FormTextarea
                label="Additional notes"
                optional
                placeholder="For example: adjacent rooms, wheelchair access, or travelling with young children…"
                error={errors.notes?.message}
                {...register("notes")}
              />
            </div>
          </section>

          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {submitError}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.68rem] leading-5 text-muted">
              Review your details next; nothing is submitted until you confirm.
            </p>
            <Button type="submit" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Review booking
            </Button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24">
          <div className="surface-card overflow-hidden">
            <div className="relative h-36">
              <Image
                src={umrahPackage.image}
                alt={`${umrahPackage.name} package`}
                fill
                sizes="400px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-brand-deep/30 to-transparent" />
              <div className="absolute inset-x-4 bottom-3">
                <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-gold">
                  Selected package
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {umrahPackage.name}
                </p>
              </div>
            </div>

            <div className="p-5">
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="emerald">{umrahPackage.category}</Badge>
                <Badge tone="neutral">{umrahPackage.durationDays} days</Badge>
              </div>

              <div className="mt-4 space-y-2.5 border-b border-line pb-4 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-brand" />
                    Departure
                  </span>
                  <span className="text-right font-semibold text-ink">
                    {formatDate(umrahPackage.departureDate)}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <Clock3 className="h-3.5 w-3.5 text-brand" />
                    Duration
                  </span>
                  <span className="text-right font-semibold text-ink">
                    {umrahPackage.durationDays} days
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <Building2 className="h-3.5 w-3.5 text-brand" />
                    Makkah
                  </span>
                  <span className="max-w-[10rem] text-right font-semibold text-ink">
                    {umrahPackage.makkahHotel.name}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <Building2 className="h-3.5 w-3.5 text-brand" />
                    Madinah
                  </span>
                  <span className="max-w-[10rem] text-right font-semibold text-ink">
                    {umrahPackage.madinahHotel.name}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-3 text-muted">
                  <span>Price per person</span>
                  <span className="font-semibold text-ink">{formatPkr(umrahPackage.pricePkr)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-muted">
                  <span>Travellers</span>
                  <span className="font-semibold text-ink">{travellers}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
                  <span className="font-semibold text-ink">Estimated total</span>
                  <span className="font-display text-lg font-semibold text-brand-deep">
                    {formatPkr(estimatedTotal)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-mist/70 p-3">
                <Plane className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                <p className="text-[0.62rem] leading-5 text-muted">
                  Estimate only. Final pricing and availability would be confirmed by the
                  agency in a production system.
                </p>
              </div>

              <p className="mt-3 flex items-start gap-2 text-[0.62rem] leading-5 text-muted">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                This creates a local demo booking. No payment is collected.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={Boolean(review)}
        onClose={() => {
          if (!reviewLoading) setReview(null);
        }}
        title="Review your booking"
        description="Please check the details below before creating the demonstration booking."
        size="lg"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setReview(null)}
              disabled={reviewLoading}
            >
              Edit details
            </Button>
            <Button onClick={confirmBooking} loading={reviewLoading}>
              Confirm demo booking
            </Button>
          </>
        }
      >
        {review ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Full name", review.fullName],
                ["Email", review.email],
                ["Mobile", review.phone],
                ["WhatsApp", review.whatsapp],
                ["Travellers", String(review.travellers)],
                ["Departure date", formatDate(review.departureDate)],
                ["CNIC", maskDocument(review.cnic)],
                ["Passport", maskDocument(review.passport)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line bg-brand-mist/40 px-3.5 py-2.5">
                  <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-xs font-semibold text-ink">{value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    Selected package
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-deep">{umrahPackage.name}</p>
                  <p className="mt-0.5 text-[0.68rem] text-muted">
                    {umrahPackage.durationDays} days · {formatDate(umrahPackage.departureDate)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    Estimated total
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-brand-deep">
                    {formatPkr(umrahPackage.pricePkr * review.travellers)}
                  </p>
                </div>
              </div>
            </div>

            {review.notes ? (
              <div>
                <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Additional notes
                </p>
                <p className="mt-1.5 rounded-xl bg-brand-mist/50 p-3 text-xs leading-6 text-ink/80">
                  {review.notes}
                </p>
              </div>
            ) : null}

            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {submitError}
              </div>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-xl bg-brand-mist/70 px-4 py-3 text-[0.68rem] leading-5 text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              Confirming creates a sample booking in this browser. CNIC and passport values
              are not saved to storage. Nothing is sent to a real agency.
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(successBooking)}
        onClose={() => router.push("/portal/bookings")}
        title="Booking request created"
        size="sm"
        footer={
          <>
            <ButtonLink href="/portal/packages" variant="outline">
              Browse more journeys
            </ButtonLink>
            <ButtonLink href="/portal/bookings">View my bookings</ButtonLink>
          </>
        }
      >
        {successBooking ? (
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-brand">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-brand-deep">
              Your demo booking is saved.
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Please keep this reference for your demonstration records.
            </p>
            <div className="mt-5 rounded-xl border border-dashed border-brand/25 bg-brand-light/50 px-4 py-4">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-muted">
                Demo booking reference
              </p>
              <p className="mt-1 font-mono text-lg font-bold tracking-[0.06em] text-brand-deep">
                {successBooking.id}
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-xl bg-brand-mist/60 p-3">
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Package
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  {successBooking.packageName}
                </p>
              </div>
              <div className="rounded-xl bg-brand-mist/60 p-3">
                <p className="text-[0.56rem] font-bold uppercase tracking-[0.14em] text-muted">
                  Status
                </p>
                <p className="mt-1 text-xs font-semibold text-amber-700">Pending review</p>
              </div>
            </div>
            <p className="mt-4 text-[0.64rem] leading-5 text-muted">
              This request has not been sent to MI International Travels And Tours. It is
              stored locally for demonstration purposes only.
            </p>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
