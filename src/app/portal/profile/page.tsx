"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FormInput } from "@/components/ui/form-fields";
import { LoadingState } from "@/components/ui/feedback";
import { useAuth } from "@/lib/auth/auth-provider";
import { useData } from "@/lib/providers/data-provider";
import type { AuthUser, Booking } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(80, "Name is too long."),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value.length === 0 || /^\+?[0-9][0-9()\s-]{8,19}$/.test(value),
      "Enter a valid phone number or leave it blank.",
    ),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user } = useAuth();
  const { bookings, ready } = useData();

  if (!ready || !user) return <LoadingState label="Loading your profile…" />;

  return (
    <ProfileContent user={user} bookings={bookings.filter((item) => item.userId === user.id)} />
  );
}

function ProfileContent({ user, bookings }: { user: AuthUser; bookings: Booking[] }) {
  const { updateProfile } = useAuth();
  const { updateCustomer } = useData();
  const [saved, setSaved] = useState(false);

  // This component only mounts once the demo session is restored, so the form
  // starts with the correct name and phone values.
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? "",
    },
  });

  const pending = bookings.filter((booking) => booking.status === "Pending").length;

  async function onSubmit(values: ProfileValues) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    updateProfile({ name: values.name, phone: values.phone || undefined });
    updateCustomer(user.id, { name: values.name, phone: values.phone || undefined });
    setSaved(true);
  }

  return (
    <div className="space-y-6">
      <section>
        <Badge tone="emerald">My profile · Demo</Badge>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
          My Profile
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
          Keep your contact details up to date for this demonstration experience.
        </p>
      </section>

      {saved ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">
            Your demo profile has been updated. Changes are stored without any sensitive
            identity documents.
          </span>
          <button
            type="button"
            onClick={() => setSaved(false)}
            className="font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <section className="surface-card p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <UserRound className="h-4.5 w-4.5 text-brand" />
            <h2 className="font-display text-xl font-semibold text-brand-deep">
              Personal details
            </h2>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted">
            Your email address is used as your demo account identifier and cannot be
            changed here.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
            <FormInput
              label="Full name"
              autoComplete="name"
              leadingIcon={<UserRound className="h-4 w-4" />}
              error={errors.name?.message}
              {...register("name")}
            />
            <FormInput
              label="Email address"
              type="email"
              value={user.email}
              readOnly
              leadingIcon={<Mail className="h-4 w-4" />}
              hint="Email changes are disabled in the demo."
              className="bg-brand-mist/50 text-muted"
            />
            <FormInput
              label="Phone number"
              type="tel"
              placeholder="+92 3XX XXXXXXX"
              autoComplete="tel"
              optional
              error={errors.phone?.message}
              hint="Use a placeholder number in this demo."
              {...register("phone")}
            />

            <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-[0.66rem] leading-5 text-muted">
                Only your name and phone number are updated.
              </p>
              <Button type="submit" loading={isSubmitting}>
                Save changes
              </Button>
            </div>
          </form>
        </section>

        <div className="space-y-4">
          <section className="surface-card overflow-hidden">
            <div className="bg-brand-deep px-5 py-6 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/10 font-display text-xl font-semibold text-white">
                {initials(user.name)}
              </span>
              <p className="mt-3 font-display text-xl font-semibold text-white">
                {user.name}
              </p>
              <p className="mt-0.5 break-all text-[0.7rem] text-white/55">{user.email}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold">
                <BadgeCheck className="h-3.5 w-3.5" />
                Customer account
              </span>
            </div>
            <div className="grid grid-cols-2 divide-x divide-line">
              <div className="p-4 text-center">
                <p className="font-display text-2xl font-semibold text-brand-deep">
                  {bookings.length}
                </p>
                <p className="mt-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  Bookings
                </p>
              </div>
              <div className="p-4 text-center">
                <p className="font-display text-2xl font-semibold text-brand-deep">{pending}</p>
                <p className="mt-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  Pending
                </p>
              </div>
            </div>
            <div className="border-t border-line px-4 py-3 text-[0.68rem] text-muted">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-brand" />
                Member since {formatDate(user.createdAt)}
              </span>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-brand" />
              <h2 className="font-display text-lg font-semibold text-brand-deep">
                Privacy &amp; security
              </h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.7rem] leading-5 text-muted">
              <li className="flex gap-2">
                <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                Passwords are held in demo source/memory only and never stored in
                localStorage.
              </li>
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                CNIC and passport fields are not persisted. Only non-sensitive booking
                details are saved.
              </li>
              <li className="flex gap-2">
                <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                This is mock authentication for frontend testing, not a production security
                system.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-dashed border-brand/20 bg-brand-light/50 p-4">
            <p className="text-[0.64rem] leading-5 text-muted">
              <strong className="font-semibold text-ink">Session note:</strong> Your demo
              session is remembered in this browser. Newly created accounts are available
              for the current browser session only.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
