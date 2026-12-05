"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  ImageIcon,
  Info,
  Save,
  Sparkles,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FormInput, FormSelect, FormTextarea } from "@/components/ui/form-fields";
import { useData } from "@/lib/providers/data-provider";
import { PACKAGE_CATEGORIES, PACKAGE_IMAGE_OPTIONS } from "@/lib/data/packages";
import type { PackageInput, UmrahPackage } from "@/lib/types";
import { cn, formatDate, formatPkr } from "@/lib/utils";

const lineList = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const packageSchema = z
  .object({
    name: z.string().trim().min(3, "Enter a package name.").max(70, "Keep the name under 70 characters."),
    category: z.enum(["Economy", "Standard", "Premium", "Family", "Short Stay", "Extended"]),
    image: z.string().min(1, "Choose a main image."),
    gallery: z.array(z.string()).min(1, "Choose at least one gallery image."),
    durationDays: z
      .number({ message: "Enter the duration." })
      .int("Use a whole number.")
      .min(1, "At least one day.")
      .max(60, "Keep the duration under 60 days."),
    pricePkr: z
      .number({ message: "Enter the price in PKR." })
      .int("Use a whole number.")
      .min(10000, "Minimum demo price is PKR 10,000.")
      .max(5000000, "Maximum demo price is PKR 5,000,000."),
    departureDate: z.string().min(1, "Choose a departure date."),
    returnDate: z.string().min(1, "Choose a return date."),
    makkahHotelName: z.string().trim().min(2, "Enter the Makkah hotel name."),
    makkahHotelRating: z.string().trim().min(2, "Enter the hotel rating."),
    makkahHotelDistance: z.string().trim().min(2, "Describe the distance from the Haram."),
    makkahRoomType: z.string().trim().min(2, "Describe the room type."),
    makkahNights: z
      .number({ message: "Enter Makkah nights." })
      .int("Use a whole number.")
      .min(0, "Cannot be negative.")
      .max(30, "Keep nights under 30."),
    madinahHotelName: z.string().trim().min(2, "Enter the Madinah hotel name."),
    madinahHotelRating: z.string().trim().min(2, "Enter the hotel rating."),
    madinahHotelDistance: z.string().trim().min(2, "Describe the distance from the Haram."),
    madinahRoomType: z.string().trim().min(2, "Describe the room type."),
    madinahNights: z
      .number({ message: "Enter Madinah nights." })
      .int("Use a whole number.")
      .min(0, "Cannot be negative.")
      .max(30, "Keep nights under 30."),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Add a short summary (at least 10 characters).")
      .max(220, "Keep the summary under 220 characters."),
    description: z
      .string()
      .trim()
      .min(40, "Add a fuller description (at least 40 characters)."),
    transport: z.string().trim().min(5, "Describe the transport arrangements."),
    flight: z.string().trim().min(5, "Describe the flight arrangements."),
    inclusions: z
      .string()
      .trim()
      .refine((value) => lineList(value).length > 0, "Add at least one inclusion."),
    exclusions: z
      .string()
      .trim()
      .refine((value) => lineList(value).length > 0, "Add at least one exclusion."),
    available: z.boolean(),
    featured: z.boolean(),
  })
  .refine(
    (values) =>
      new Date(`${values.returnDate}T00:00:00`).getTime() >=
      new Date(`${values.departureDate}T00:00:00`).getTime(),
    { path: ["returnDate"], message: "Return date must be on or after departure." },
  );

type PackageFormValues = z.infer<typeof packageSchema>;

function toFormValues(pkg?: UmrahPackage): PackageFormValues {
  if (!pkg) {
    return {
      name: "",
      category: "Standard",
      image: "/images/kaaba-hero.jpg",
      gallery: ["/images/kaaba-hero.jpg", "/images/madinah-nabawi.jpg", "/images/hotel-2.jpg"],
      durationDays: 14,
      pricePkr: 350000,
      departureDate: "2027-01-15",
      returnDate: "2027-01-29",
      makkahHotelName: "",
      makkahHotelRating: "4-star",
      makkahHotelDistance: "",
      makkahRoomType: "Double sharing",
      makkahNights: 7,
      madinahHotelName: "",
      madinahHotelRating: "4-star",
      madinahHotelDistance: "",
      madinahRoomType: "Double sharing",
      madinahNights: 6,
      shortDescription: "",
      description: "",
      transport: "",
      flight: "",
      inclusions: "Umrah visa processing (demo)\nReturn economy flights\nAirport and intercity transfers\nDaily breakfast",
      exclusions: "Travel insurance\nLunches and dinners\nPersonal expenses",
      available: true,
      featured: false,
    };
  }

  return {
    name: pkg.name,
    category: pkg.category,
    image: pkg.image,
    gallery: pkg.gallery.length > 0 ? pkg.gallery : [pkg.image],
    durationDays: pkg.durationDays,
    pricePkr: pkg.pricePkr,
    departureDate: pkg.departureDate,
    returnDate: pkg.returnDate,
    makkahHotelName: pkg.makkahHotel.name,
    makkahHotelRating: pkg.makkahHotel.rating,
    makkahHotelDistance: pkg.makkahHotel.distance,
    makkahRoomType: pkg.makkahHotel.roomType,
    makkahNights: pkg.makkahHotel.nights,
    madinahHotelName: pkg.madinahHotel.name,
    madinahHotelRating: pkg.madinahHotel.rating,
    madinahHotelDistance: pkg.madinahHotel.distance,
    madinahRoomType: pkg.madinahHotel.roomType,
    madinahNights: pkg.madinahHotel.nights,
    shortDescription: pkg.shortDescription,
    description: pkg.description,
    transport: pkg.transport,
    flight: pkg.flight,
    inclusions: pkg.inclusions.join("\n"),
    exclusions: pkg.exclusions.join("\n"),
    available: pkg.available,
    featured: Boolean(pkg.featured),
  };
}

function formValuesToInput(values: PackageFormValues): PackageInput {
  return {
    name: values.name.trim(),
    category: values.category,
    image: values.image,
    gallery: values.gallery.length > 0 ? values.gallery : [values.image],
    durationDays: values.durationDays,
    pricePkr: values.pricePkr,
    departureDate: values.departureDate,
    returnDate: values.returnDate,
    makkahHotel: {
      name: values.makkahHotelName.trim(),
      rating: values.makkahHotelRating.trim(),
      distance: values.makkahHotelDistance.trim(),
      roomType: values.makkahRoomType.trim(),
      nights: values.makkahNights,
    },
    madinahHotel: {
      name: values.madinahHotelName.trim(),
      rating: values.madinahHotelRating.trim(),
      distance: values.madinahHotelDistance.trim(),
      roomType: values.madinahRoomType.trim(),
      nights: values.madinahNights,
    },
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
    transport: values.transport.trim(),
    flight: values.flight.trim(),
    inclusions: lineList(values.inclusions),
    exclusions: lineList(values.exclusions),
    available: values.available,
    featured: values.featured,
  };
}

function FormSection({
  step,
  icon: Icon,
  title,
  description,
  children,
}: {
  step: string;
  icon?: typeof Sparkles;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-[0.62rem] font-bold text-white">
          {step}
        </span>
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-brand-deep">
            {Icon ? <Icon className="h-4 w-4 text-gold" /> : null}
            {title}
          </h2>
          <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function PackageForm({ initialPackage }: { initialPackage?: UmrahPackage }) {
  const router = useRouter();
  const { addPackage, updatePackage } = useData();
  const [formError, setFormError] = useState<string | null>(null);
  const isEdit = Boolean(initialPackage);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: toFormValues(initialPackage),
  });

  const image = useWatch({ control, name: "image" });
  const gallery = useWatch({ control, name: "gallery" }) ?? [];
  const category = useWatch({ control, name: "category" });
  const durationDays = useWatch({ control, name: "durationDays" });
  const pricePkr = useWatch({ control, name: "pricePkr" });
  const departureDate = useWatch({ control, name: "departureDate" });
  const returnDate = useWatch({ control, name: "returnDate" });
  const available = useWatch({ control, name: "available" });
  const name = useWatch({ control, name: "name" });

  function toggleGallery(src: string) {
    const next = gallery.includes(src)
      ? gallery.filter((item) => item !== src)
      : [...gallery, src];
    setValue("gallery", next.length > 0 ? next : [src], { shouldValidate: true });
  }

  async function onSubmit(values: PackageFormValues) {
    setFormError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const input = formValuesToInput(values);
      if (initialPackage) {
        updatePackage(initialPackage.id, input);
      } else {
        addPackage(input);
      }
      router.push("/admin/packages");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not save the package. Please try again.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/admin/packages"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to packages
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge tone="emerald">{isEdit ? "Edit package" : "New package"}</Badge>
            <Badge tone="gold">Demo data</Badge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
            {isEdit ? `Edit ${initialPackage?.name}` : "Create a package"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            Define the demonstration package details customers will see in the portal. Nothing
            is published outside this browser.
          </p>
        </div>
      </div>

      {!isEdit ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-brand/15 bg-brand-light/60 px-4 py-3.5 text-[0.72rem] leading-6 text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <p>
            This admin form is intentionally detailed so the package detail page has complete
            demonstration content. Required fields are validated before saving.
          </p>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr] xl:items-start">
        <div className="space-y-5">
          <FormSection
            step="01"
            title="Package basics"
            description="The essentials customers see first in the catalogue."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Package name"
                placeholder="e.g. Premium Umrah"
                error={errors.name?.message}
                containerClassName="sm:col-span-2"
                {...register("name")}
              />
              <FormSelect
                label="Category"
                error={errors.category?.message}
                {...register("category")}
              >
                {PACKAGE_CATEGORIES.filter((item) => item !== "All").map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </FormSelect>
              <FormInput
                label="Price per person (PKR)"
                type="number"
                min={10000}
                step={5000}
                inputMode="numeric"
                hint="Demo price only — no payment is collected."
                error={errors.pricePkr?.message}
                {...register("pricePkr", { valueAsNumber: true })}
              />
              <FormInput
                label="Duration (days)"
                type="number"
                min={1}
                max={60}
                inputMode="numeric"
                error={errors.durationDays?.message}
                {...register("durationDays", { valueAsNumber: true })}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  label="Departure date"
                  type="date"
                  error={errors.departureDate?.message}
                  {...register("departureDate")}
                />
                <FormInput
                  label="Return date"
                  type="date"
                  error={errors.returnDate?.message}
                  {...register("returnDate")}
                />
              </div>
            </div>

            <FormInput
              label="Short summary"
              placeholder="One or two sentences for the package card…"
              error={errors.shortDescription?.message}
              containerClassName="mt-4"
              {...register("shortDescription")}
            />
            <FormTextarea
              label="Full description"
              placeholder="Describe the journey, the pace, and who it suits…"
              className="min-h-32"
              error={errors.description?.message}
              containerClassName="mt-4"
              {...register("description")}
            />

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5 transition-colors hover:bg-brand-mist/50">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-line accent-[#0b6b4f]"
                  {...register("available")}
                />
                <span>
                  <span className="block text-xs font-semibold text-ink">Available to book</span>
                  <span className="mt-0.5 block text-[0.66rem] leading-5 text-muted">
                    Customers can submit demo bookings.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5 transition-colors hover:bg-brand-mist/50">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-line accent-[#0b6b4f]"
                  {...register("featured")}
                />
                <span>
                  <span className="block text-xs font-semibold text-ink">Featured package</span>
                  <span className="mt-0.5 block text-[0.66rem] leading-5 text-muted">
                    Highlight this journey in demo selections.
                  </span>
                </span>
              </label>
            </div>
          </FormSection>

          <FormSection
            step="02"
            icon={ImageIcon}
            title="Imagery"
            description="Select a main image and the gallery images shown on the detail page."
          >
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
              Main image
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {PACKAGE_IMAGE_OPTIONS.map((option) => {
                const active = image === option.src;
                return (
                  <button
                    key={option.src}
                    type="button"
                    onClick={() => setValue("image", option.src, { shouldValidate: true })}
                    aria-pressed={active}
                    aria-label={`Use ${option.label} as main image`}
                    className={cn(
                      "group relative aspect-[4/3] overflow-hidden rounded-lg ring-2 transition-all",
                      active ? "ring-brand" : "ring-transparent hover:ring-brand/30",
                    )}
                  >
                    <Image
                      src={option.src}
                      alt={option.label}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-deep/85 to-transparent px-1.5 pb-1 pt-3 text-left text-[0.52rem] font-semibold leading-3 text-white">
                      {option.label}
                    </span>
                    {active ? (
                      <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-brand text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {errors.image?.message ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.image.message}
              </p>
            ) : null}

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                Gallery images
              </p>
              <p className="text-[0.62rem] text-muted">{gallery.length} selected</p>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {PACKAGE_IMAGE_OPTIONS.slice(0, 10).map((option) => {
                const active = gallery.includes(option.src);
                return (
                  <button
                    key={option.src}
                    type="button"
                    onClick={() => toggleGallery(option.src)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.62rem] font-semibold transition-colors",
                      active
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-ink/65 hover:border-brand/30 hover:bg-brand-mist",
                    )}
                  >
                    {active ? <Check className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                    {option.label}
                  </button>
                );
              })}
            </div>
            {errors.gallery?.message ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.gallery.message}
              </p>
            ) : null}
          </FormSection>

          <FormSection
            step="03"
            icon={Building2}
            title="Makkah accommodation"
            description="Hotel details for the Makkah portion of the journey."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Hotel name"
                placeholder="e.g. Elaf Bakkah"
                error={errors.makkahHotelName?.message}
                containerClassName="sm:col-span-2"
                {...register("makkahHotelName")}
              />
              <FormInput
                label="Rating"
                placeholder="e.g. 5-star"
                error={errors.makkahHotelRating?.message}
                {...register("makkahHotelRating")}
              />
              <FormInput
                label="Room type"
                placeholder="e.g. Double sharing"
                error={errors.makkahRoomType?.message}
                {...register("makkahRoomType")}
              />
              <FormInput
                label="Distance from the Haram"
                placeholder="e.g. 250 m from Masjid al-Haram"
                error={errors.makkahHotelDistance?.message}
                {...register("makkahHotelDistance")}
              />
              <FormInput
                label="Nights in Makkah"
                type="number"
                min={0}
                max={30}
                inputMode="numeric"
                error={errors.makkahNights?.message}
                {...register("makkahNights", { valueAsNumber: true })}
              />
            </div>
          </FormSection>

          <FormSection
            step="04"
            icon={Building2}
            title="Madinah accommodation"
            description="Hotel details for the Madinah portion of the journey."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Hotel name"
                placeholder="e.g. Anwar Al Madinah Movenpick"
                error={errors.madinahHotelName?.message}
                containerClassName="sm:col-span-2"
                {...register("madinahHotelName")}
              />
              <FormInput
                label="Rating"
                placeholder="e.g. 5-star"
                error={errors.madinahHotelRating?.message}
                {...register("madinahHotelRating")}
              />
              <FormInput
                label="Room type"
                placeholder="e.g. Double sharing"
                error={errors.madinahRoomType?.message}
                {...register("madinahRoomType")}
              />
              <FormInput
                label="Distance from the Haram"
                placeholder="e.g. 100 m from Masjid an-Nabawi"
                error={errors.madinahHotelDistance?.message}
                {...register("madinahHotelDistance")}
              />
              <FormInput
                label="Nights in Madinah"
                type="number"
                min={0}
                max={30}
                inputMode="numeric"
                error={errors.madinahNights?.message}
                {...register("madinahNights", { valueAsNumber: true })}
              />
            </div>
          </FormSection>

          <FormSection
            step="05"
            title="Travel & inclusions"
            description="Flights, transport, and what the sample package includes."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormTextarea
                label="Flight arrangements"
                placeholder="e.g. Return economy flights from Karachi…"
                error={errors.flight?.message}
                {...register("flight")}
              />
              <FormTextarea
                label="Transport arrangements"
                placeholder="e.g. Air-conditioned shared coach transfers…"
                error={errors.transport?.message}
                {...register("transport")}
              />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <FormTextarea
                label="Inclusions"
                hint="One item per line."
                className="min-h-36"
                error={errors.inclusions?.message}
                {...register("inclusions")}
              />
              <FormTextarea
                label="Exclusions"
                hint="One item per line."
                className="min-h-36"
                error={errors.exclusions?.message}
                {...register("exclusions")}
              />
            </div>
          </FormSection>

          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.68rem] leading-5 text-muted">
              {isEdit
                ? "Saving updates this demo package in the customer portal."
                : "The new package will appear in the customer portal immediately."}
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <ButtonLink href="/admin/packages" variant="outline">
                Cancel
              </ButtonLink>
              <Button
                type="submit"
                loading={isSubmitting}
                leftIcon={<Save className="h-4 w-4" />}
              >
                {isEdit ? "Save changes" : "Create package"}
              </Button>
            </div>
          </div>
        </div>

        <aside className="xl:sticky xl:top-24">
          <div className="surface-card overflow-hidden">
            <div className="relative h-40">
              {image ? (
                <Image
                  src={image}
                  alt="Selected package preview"
                  fill
                  sizes="360px"
                  className="object-cover"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/90 via-brand-deep/35 to-transparent" />
              <div className="absolute inset-x-4 bottom-3">
                <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-gold">
                  Live preview
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {name || "Untitled package"}
                </p>
              </div>
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-brand-deep backdrop-blur">
                {category}
              </span>
            </div>

            <div className="p-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted">
                    Starting from
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-brand-deep">
                    {Number.isFinite(pricePkr) ? formatPkr(pricePkr) : "PKR —"}
                  </p>
                  <p className="text-[0.62rem] text-muted">per person · demo price</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em]",
                    available ? "bg-brand-light text-brand" : "bg-slate-100 text-slate-500",
                  )}
                >
                  {available ? "Available" : "Paused"}
                </span>
              </div>

              <div className="mt-4 space-y-2 border-y border-line py-3 text-[0.7rem]">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-brand" />
                    Departure
                  </span>
                  <span className="font-semibold text-ink">
                    {departureDate ? formatDate(departureDate) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-brand" />
                    Return
                  </span>
                  <span className="font-semibold text-ink">
                    {returnDate ? formatDate(returnDate) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted">Duration</span>
                  <span className="font-semibold text-ink">
                    {Number.isFinite(durationDays) ? durationDays : 0} days
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted">Gallery images</span>
                  <span className="font-semibold text-ink">{gallery.length}</span>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-mist/70 p-3">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                <p className="text-[0.62rem] leading-5 text-muted">
                  Preview updates as you type. Pricing, hotels, and availability are
                  demonstration data only.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
