import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { CONTACT, COPYRIGHT_YEAR, DEMO_DISCLAIMER, PUBLIC_NAV_LINKS, SITE_NAME } from "@/lib/constants";

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-brand-deep text-white">
      <div className="container-page py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
              Thoughtfully arranged Umrah journeys, built around comfort, guidance, and
              personal care. From your first question to your return home, we stay close.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Demo frontend experience
            </div>
          </div>

          <div>
            <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-white/60">
              Explore
            </h2>
            <ul className="mt-5 space-y-3 text-sm">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 text-white/70 transition-colors hover:text-white"
                >
                  Customer portal
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-white/60">
              Visit
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-white/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{CONTACT.office}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{CONTACT.phone} (placeholder)</span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="break-all">{CONTACT.email}</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h2 className="font-display text-xl font-medium text-white">
              Begin with a conversation
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/60">
              Tell us what matters most for your journey. Our team will help you choose
              the right pace and accommodation.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold transition-colors hover:text-white"
            >
              Contact the agency
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="text-xs leading-6 text-white/60">{DEMO_DISCLAIMER}</p>
          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {COPYRIGHT_YEAR} {SITE_NAME}. All rights reserved.
            </p>
            <p>Photography via Wikimedia Commons &amp; Unsplash · Demo content</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
