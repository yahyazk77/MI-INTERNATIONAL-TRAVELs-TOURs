import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { DEMO_DISCLAIMER, SITE_NAME, SITE_TAGLINE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Account",
  description:
    "Sign in or create a demonstration customer account for the MI International Travels And Tours portal.",
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.03fr_0.97fr]">
      <aside className="relative hidden overflow-hidden bg-brand-deep lg:block">
        <Image
          src="/images/kaaba-hero.jpg"
          alt="Pilgrims at Masjid al-Haram in Makkah"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-deep/85 via-brand-deep/55 to-brand-deep/95" />

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo tone="light" />

          <div className="max-w-xl">
            <span className="eyebrow !text-gold">A blessed journey</span>
            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.1] tracking-[-0.03em] text-white xl:text-[3.25rem]">
              {SITE_TAGLINE}
            </h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
              Sign in to explore demonstration Umrah packages, submit a sample booking, and
              follow its status inside your customer portal.
            </p>

            <ul className="mt-7 space-y-3">
              {[
                "Role-based customer and admin demo experiences",
                "Sensitive document fields are never stored in the browser",
                "Sample data only — no real bookings are processed",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs leading-6 text-white/65">
                  <span className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold">
              <ShieldCheck className="h-4 w-4" />
              Demonstration authentication
            </div>
            <p className="mt-2 text-xs leading-6 text-white/55">{DEMO_DISCLAIMER}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col bg-white">
        <header className="flex items-center justify-between gap-3 px-5 py-5 sm:gap-4 sm:px-8 lg:px-10">
          <div className="min-w-0 lg:hidden">
            <Logo priority />
          </div>
          <span className="hidden truncate text-xs font-semibold uppercase tracking-[0.16em] text-muted lg:inline">
            {SITE_NAME}
          </span>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-muted transition-colors hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to website
          </Link>
        </header>

        <main className="flex min-w-0 flex-1 items-center justify-center px-5 py-8 sm:px-8 lg:px-10">
          <div className="w-full min-w-0 max-w-md">{children}</div>
        </main>

        <footer className="px-5 pb-6 text-center text-[0.66rem] leading-5 text-muted sm:px-8 lg:px-10">
          Frontend demonstration · Mock authentication only · Not a production login
          system
        </footer>
      </div>
    </div>
  );
}
