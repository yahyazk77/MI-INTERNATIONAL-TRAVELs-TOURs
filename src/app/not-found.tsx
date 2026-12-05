import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, Home } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-mist">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[80rem] items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-brand"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-lg text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-brand shadow-sm ring-1 ring-line">
            <Compass className="h-7 w-7" />
          </span>
          <p className="mt-6 font-display text-6xl font-semibold tracking-[-0.04em] text-brand-deep">
            404
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
            This path could not be found.
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            The page may have moved, or the link may belong to another part of the
            demonstration website. Return to the homepage or continue to the contact page.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to homepage
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              Contact the team
            </ButtonLink>
          </div>
          <p className="mt-8 text-[0.66rem] leading-5 text-muted">
            MI International Travels And Tours · Frontend demonstration
          </p>
        </div>
      </main>
    </div>
  );
}
