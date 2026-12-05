"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form-fields";
import { useAuth } from "@/lib/auth/auth-provider";
import { useData } from "@/lib/providers/data-provider";

const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name."),
    email: z.string().trim().min(1, "Please enter your email address.").email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
    terms: z.boolean().refine((value) => value === true, {
      message: "Please accept the demonstration terms.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords do not match.",
  });

type SignupValues = z.infer<typeof signupSchema>;

export function SignupForm() {
  const router = useRouter();
  const { user, signUp } = useAuth();
  const { addCustomer } = useData();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  useEffect(() => {
    if (user) {
      router.replace(user.role === "admin" ? "/admin" : "/portal");
    }
  }, [user, router]);

  async function onSubmit(values: SignupValues) {
    setFormError(null);
    try {
      const created = await signUp({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      addCustomer({
        id: created.id,
        name: created.name,
        email: created.email,
        registeredAt: created.createdAt,
      });

      router.replace("/portal");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "We could not create your account. Please try again.",
      );
    }
  }

  return (
    <div>
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-light px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand">
          Customer account
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
          Create your account.
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Create a demo customer account to explore packages and submit a sample booking.
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          label="Full name"
          placeholder="Your full name"
          autoComplete="name"
          leadingIcon={<UserRound className="h-4 w-4" />}
          error={errors.name?.message}
          {...register("name")}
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
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          leadingIcon={<LockKeyhole className="h-4 w-4" />}
          trailingIcon={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-brand-mist hover:text-brand"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          hint="Use at least 8 characters with a letter and a number."
          error={errors.password?.message}
          {...register("password")}
        />
        <FormInput
          label="Confirm password"
          type={showPassword ? "text" : "password"}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          leadingIcon={<LockKeyhole className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-muted">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-line text-brand accent-[#0b6b4f] focus:ring-brand"
              aria-invalid={Boolean(errors.terms)}
              {...register("terms")}
            />
            <span>
              I understand this is a frontend demonstration. No real booking, payment, or
              personal data is processed.
            </span>
          </label>
          {errors.terms?.message ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.terms.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          loading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Create demo account
        </Button>
      </form>

      <p className="mt-4 rounded-xl bg-brand-mist/70 px-4 py-3 text-[0.66rem] leading-5 text-muted">
        New demo accounts work for this browser session. As a privacy measure, signup
        passwords are held in memory only and are never written to localStorage.
      </p>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:text-brand-dark">
          Sign in
        </Link>
      </p>
    </div>
  );
}
