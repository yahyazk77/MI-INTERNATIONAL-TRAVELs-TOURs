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
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form-fields";
import { useAuth } from "@/lib/auth/auth-provider";

const loginSchema = z.object({
  email: z.string().trim().min(1, "Please enter your email address.").email("Enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

type LoginValues = z.infer<typeof loginSchema>;

const demoAccounts = [
  {
    role: "Admin",
    email: "admin@gmail.com",
    password: "password",
    description: "Dashboard, packages, bookings & customers",
  },
  {
    role: "Client",
    email: "client@gmail.com",
    password: "password",
    description: "Customer dashboard, packages & bookings",
  },
];

export function LoginForm() {
  const router = useRouter();
  const { user, signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (user) {
      router.replace(user.role === "admin" ? "/admin" : "/portal");
    }
  }, [user, router]);

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      const signedIn = await signIn(values.email, values.password);
      router.replace(signedIn.role === "admin" ? "/admin" : "/portal");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  function fillDemo(email: string, password: string) {
    setFormError(null);
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
  }

  return (
    <div>
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-light px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand">
          <ShieldCheck className="h-3.5 w-3.5" />
          Mock sign in
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
          Welcome back.
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Sign in to continue to your customer portal or admin workspace.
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
          placeholder="Enter your password"
          autoComplete="current-password"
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
          error={errors.password?.message}
          {...register("password")}
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          loading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Sign in
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-brand-mist/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-muted">
            Demo accounts
          </p>
          <span className="text-[0.6rem] text-muted">Password: password</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2">
          {demoAccounts.map((account) => (
            <button
              key={account.role}
              type="button"
              onClick={() => fillDemo(account.email, account.password)}
              className="group flex min-w-0 items-center gap-3 rounded-xl border border-line bg-white p-3 text-left transition-all hover:border-brand/30 hover:bg-white"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-white">
                {account.role === "Admin" ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <UserRound className="h-4 w-4" />
                )}
              </span>
              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="block truncate text-xs font-bold text-ink">{account.role}</span>
                <span className="block truncate text-[0.68rem] text-muted">
                  {account.email} · {account.description}
                </span>
              </span>
              <span className="hidden shrink-0 text-[0.62rem] font-semibold text-brand opacity-0 transition-opacity group-hover:opacity-100 sm:inline">
                Use
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[0.62rem] leading-5 text-muted">
          Credentials are demo-only and never written to browser storage. This is not a
          production authentication system.
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        New to MI International?{" "}
        <Link href="/signup" className="font-semibold text-brand hover:text-brand-dark">
          Create a customer account
        </Link>
      </p>
    </div>
  );
}
