import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Compass,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet MI International Travels And Tours — a Pakistan-based Umrah travel agency built around personal care, thoughtful planning, and comfortable journeys to Makkah and Madinah.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About ${SITE_NAME}`,
    description:
      "A Pakistan-based Umrah travel agency built around personal care, thoughtful planning, and comfortable journeys to Makkah and Madinah.",
    images: ["/images/madinah-nabawi.jpg"],
  },
};

const values = [
  {
    icon: HeartHandshake,
    title: "Care first",
    text: "Every recommendation begins with your comfort, your companions, and your intentions — not a sales target.",
  },
  {
    icon: ShieldCheck,
    title: "Clarity always",
    text: "Straightforward information about what is included, what is not, and what you can expect at every stage.",
  },
  {
    icon: Compass,
    title: "Thoughtful pacing",
    text: "Space for worship, rest, and reflection. We never treat your pilgrimage as a checklist.",
  },
  {
    icon: Leaf,
    title: "Quiet excellence",
    text: "Well-chosen hotels, punctual transfers, and details handled before they become your concern.",
  },
  {
    icon: Users,
    title: "Family-minded",
    text: "Plans that work for children, parents, and elders travelling together, with room for individual needs.",
  },
  {
    icon: Sparkles,
    title: "Respect for the journey",
    text: "Humility, patience, and sincerity guide how we speak about Umrah and how we serve every guest.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-deep">
        <Image
          src="/images/madinah-nabawi.jpg"
          alt="Aerial view of Masjid an-Nabawi in Madinah"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/85 to-brand-deep/35" />
        <div className="container-page relative py-20 lg:py-28">
          <span className="eyebrow !text-gold">About the agency</span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            Travel that begins with understanding.
          </h1>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-7 text-white/65 sm:text-lg sm:leading-8">
            MI International Travels And Tours exists to make the journey to Makkah and
            Madinah feel clearer, calmer, and more personal — for every pilgrim we serve.
          </p>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="A travel agency built around one of life's most meaningful journeys."
              description="We are a Pakistan-based agency focused on Umrah travel. Our work is simple in principle and detailed in practice: listen carefully, recommend honestly, and stay available."
            />
            <div className="prose-copy mt-5 text-sm leading-7 text-muted">
              <p>
                Umrah is not an ordinary trip. It asks for preparation, patience, and a
                deep respect for the experience. That is why we build every itinerary
                around the people travelling — their ages, their energy, their hopes for
                the journey, and the practical realities of their schedule and budget.
              </p>
              <p>
                We believe good travel support should feel human. You should know who is
                looking after your arrangements, how to reach them, and what happens next.
                Our team works to make those answers clear from the first conversation.
              </p>
              <p>
                This website is currently a frontend demonstration. Package details,
                pricing, and availability shown here are sample data. A future release
                will connect the experience to verified inventory and real booking
                services.
              </p>
            </div>
            <ButtonLink
              href="/contact"
              className="mt-7"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Start a conversation
            </ButtonLink>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem]">
              <Image
                src="/images/kaaba-hero.jpg"
                alt="Pilgrims at the Kaaba in Masjid al-Haram"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-7 -left-3 max-w-[15rem] rounded-2xl border border-line bg-white p-5 shadow-xl sm:-left-6">
              <Award className="h-5 w-5 text-gold" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold leading-snug text-brand-deep">
                Rooted in service, not sales.
              </p>
              <p className="mt-1.5 text-[0.72rem] leading-5 text-muted">
                A simple standard for every journey we help plan.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-mist/70 py-16 lg:py-24">
        <div className="container-page">
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-[1.5rem] bg-brand-deep p-7 text-white sm:p-9">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold">
                Our mission
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium leading-snug sm:text-3xl">
                To make the path to Umrah feel clear, comfortable, and deeply supported.
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/60">
                We do this through honest guidance, carefully chosen accommodation, and a
                team that remains present from the first question to the final transfer.
                Our aim is not to add noise to your journey, but to remove the obstacles
                around it.
              </p>
            </article>

            <article className="rounded-[1.5rem] border border-line bg-white p-7 sm:p-9">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-light px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-brand">
                Our vision
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium leading-snug text-brand-deep sm:text-3xl">
                To be the agency families recommend to the people they love most.
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted">
                We want every guest to return home feeling that their pilgrimage was
                treated with the care it deserved. That means building trust quietly,
                journey by journey, through consistency rather than claims.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow="What guides us"
          title="Values that shape the way we work."
          description="These principles influence the questions we ask, the partners we choose, and the way we respond when plans change."
          align="center"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((value) => (
            <article
              key={value.title}
              className="rounded-2xl border border-line bg-white p-6 transition-colors hover:border-brand/20"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-light text-brand">
                <value.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-brand-deep">
                {value.title}
              </h3>
              <p className="mt-2 text-[0.83rem] leading-6 text-muted">{value.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-brand-mist/70 py-16 lg:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative col-span-2 aspect-[2/1] overflow-hidden rounded-2xl">
              <Image
                src="/images/makkah-haram.jpg"
                alt="The Great Mosque of Makkah"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-2xl">
              <Image
                src="/images/hotel-2.jpg"
                alt="A calm hotel room selected for Umrah guests"
                fill
                sizes="25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-2xl">
              <Image
                src="/images/madinah-nabawi-2.jpg"
                alt="The Green Dome of Masjid an-Nabawi"
                fill
                sizes="25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Why travel with us"
              title="Because the details become your peace of mind."
            />
            <ul className="mt-6 space-y-4">
              {[
                {
                  title: "A named coordinator",
                  text: "You have a real person to speak with before and during your journey.",
                },
                {
                  title: "Accommodation chosen with purpose",
                  text: "We prioritise cleanliness, dependable service, and realistic access to the Haram.",
                },
                {
                  title: "Plans that respect your pace",
                  text: "Families with young children and elder travellers get an itinerary built around them.",
                },
                {
                  title: "No pressure, no invented promises",
                  text: "We explain the demo nature of this website and share only what can be confirmed.",
                },
              ].map((item, index) => (
                <li key={item.title} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-[0.62rem] font-bold text-brand ring-1 ring-line">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.82rem] leading-6 text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/gallery"
              variant="outline"
              className="mt-7"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Explore the gallery
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="rounded-[1.75rem] border border-line bg-white p-8 text-center shadow-[0_24px_60px_-50px_rgba(6,61,45,0.4)] sm:p-12">
          <span className="eyebrow justify-center">Next step</span>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-medium leading-tight text-brand-deep sm:text-4xl">
            We would be honoured to help you plan.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted">
            Share your questions with our team, or create a customer account to explore
            the demonstration package catalogue.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/contact">Contact us</ButtonLink>
            <ButtonLink href="/signup" variant="outline">
              Create an account
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
