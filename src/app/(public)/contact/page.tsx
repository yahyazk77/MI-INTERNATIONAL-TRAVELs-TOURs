import type { Metadata } from "next";
import {
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { CONTACT, DEMO_DISCLAIMER, SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact MI International Travels And Tours to discuss Umrah planning, family journeys, and group travel. Contact details shown here are placeholders for the demo.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: `Contact | ${SITE_NAME}`,
    description:
      "Start a conversation about your Umrah journey with MI International Travels And Tours.",
    images: ["/images/madinah-nabawi.jpg"],
  },
};

const contactCards = [
  {
    icon: Phone,
    label: "Phone",
    value: CONTACT.phone,
    note: "Placeholder — no real number published",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: CONTACT.whatsapp,
    note: "Placeholder — no real number published",
  },
  {
    icon: Mail,
    label: "Email",
    value: CONTACT.email,
    note: "Reserved example domain",
  },
  {
    icon: MapPin,
    label: "Office",
    value: CONTACT.office,
    note: "Address to be confirmed before launch",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-line bg-brand-mist/60">
        <div className="container-page py-14 lg:py-20">
          <span className="eyebrow">Contact</span>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-brand-deep sm:text-5xl">
            Begin with a conversation.
          </h1>
          <p className="mt-5 max-w-2xl text-[0.95rem] leading-7 text-muted">
            Tell us who is travelling and what you hope the journey to feel like. We will
            help you understand the next steps with clarity.
          </p>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-brand-deep">
              Contact information
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Contact details below are deliberate placeholders. No real phone number,
              WhatsApp number, email inbox, or office address has been invented for this
              demonstration.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {contactCards.map((item) => (
                <div
                  key={item.label}
                  className="flex min-w-0 gap-3.5 rounded-2xl border border-line bg-white p-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-light text-brand">
                    <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                      {item.label}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-ink [overflow-wrap:anywhere]">
                      {item.value}
                    </p>
                    <p className="mt-1 text-[0.68rem] leading-5 text-muted">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex min-w-0 gap-3.5 rounded-2xl border border-line bg-brand-mist/60 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand ring-1 ring-line">
                <Clock3 className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                  Office hours
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">{CONTACT.hours}</p>
              </div>
            </div>

            <div className="relative mt-6 overflow-hidden rounded-2xl border border-line bg-[#eef4f0]">
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "linear-gradient(#dbe7df 1px, transparent 1px), linear-gradient(90deg, #dbe7df 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                }}
              />
              <div className="relative flex min-h-52 flex-col items-center justify-center px-6 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-brand shadow-sm ring-1 ring-line">
                  <MapPin className="h-5 w-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-brand-deep">
                  Office map placeholder
                </p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-muted">
                  A live map will appear here once the agency&rsquo;s verified office
                  address is confirmed.
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-[1.5rem] border border-line bg-white p-5 shadow-[0_24px_60px_-48px_rgba(6,61,45,0.4)] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-brand-deep">
                  Send a demo enquiry
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  Fields marked with validation messages help demonstrate the production
                  form experience.
                </p>
              </div>
              <span className="hidden rounded-full bg-brand-light px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-brand sm:inline-flex">
                Demo
              </span>
            </div>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-brand-mist/60 p-4">
          <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand" />
          <p className="text-xs leading-6 text-muted">{DEMO_DISCLAIMER}</p>
        </div>
      </section>
    </>
  );
}
