import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  Check,
  Compass,
  FileCheck2,
  HeartHandshake,
  Landmark,
  MapPin,
  Plane,
  Quote,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { DEMO_TESTIMONIALS } from "@/lib/data/testimonials";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

const trustPoints = [
  { icon: ShieldCheck, label: "Thoughtful planning" },
  { icon: Building2, label: "Stays near the Haram" },
  { icon: HeartHandshake, label: "Personal coordination" },
  { icon: Compass, label: "Guided Ziyarah" },
];

const services = [
  {
    icon: FileCheck2,
    title: "Documentation guidance",
    description:
      "Clear checklists and step-by-step support for passports, photographs, and Umrah visa requirements.",
  },
  {
    icon: Building2,
    title: "Considered accommodation",
    description:
      "Hotels selected for comfort, cleanliness, and practical access to Masjid al-Haram and Masjid an-Nabawi.",
  },
  {
    icon: Plane,
    title: "Transfers, handled",
    description:
      "Airport meet-and-assist, intercity travel, and Ziyarah transport arranged around your group's rhythm.",
  },
  {
    icon: MapPin,
    title: "Guided Ziyarah",
    description:
      "Visit the places that matter with context and care, at a pace that leaves room for reflection.",
  },
  {
    icon: Users,
    title: "Families & groups",
    description:
      "Room arrangements, child-friendly pacing, and a coordinator who understands the needs of your group.",
  },
  {
    icon: HeartHandshake,
    title: "A real point of contact",
    description:
      "One dedicated coordinator from your first enquiry to your return, available when questions arise.",
  },
];

const journeySteps = [
  {
    icon: FileCheck2,
    step: "01",
    title: "Prepare with clarity",
    description:
      "We begin with a conversation about your dates, budget, and travel companions, then guide you through documents and visa requirements.",
  },
  {
    icon: Landmark,
    step: "02",
    title: "Arrive for Umrah",
    description:
      "Land in Jeddah, transfer to your Makkah hotel, and complete your Umrah with a coordinator close at hand.",
  },
  {
    icon: CalendarCheck,
    step: "03",
    title: "Settle into the rhythm",
    description:
      "Balance worship with guided Ziyarah, rest, and free time — then travel to Madinah for the next chapter of your journey.",
  },
  {
    icon: Sparkles,
    step: "04",
    title: "Return with intention",
    description:
      "We arrange your final transfers and send you home with a clear record of your journey and a team that remains reachable.",
  },
];

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    slogan: SITE_TAGLINE,
    areaServed: "Pakistan",
    knowsAbout: ["Umrah", "Makkah", "Madinah", "Ziyarah", "Family pilgrimages"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className="relative isolate overflow-hidden bg-brand-deep">
        <Image
          src="/images/kaaba-hero.jpg"
          alt="Pilgrims gathered around the Kaaba at Masjid al-Haram in Makkah"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/80 to-brand-deep/30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(198,161,91,0.13),transparent_55%)]" />

        <div className="container-page relative flex min-h-[38rem] flex-col justify-center py-16 sm:min-h-[42rem] lg:min-h-[46rem] lg:py-24">
          <div className="max-w-3xl">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-gold backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Umrah journeys · Pakistan
            </span>

            <h1 className="animate-fade-up delay-100 mt-6 max-w-2xl font-display text-[2.7rem] font-medium leading-[1.05] tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.35rem]">
              Your Blessed Umrah Journey{" "}
              <em className="font-normal text-gold not-italic">Starts Here</em>
            </h1>

            <p className="animate-fade-up delay-200 mt-6 max-w-xl text-[0.98rem] leading-7 text-white/70 sm:text-lg sm:leading-8">
              From your first intention to your safe return home, MI International
              Travels And Tours arranges every detail with care — comfortable stays,
              guided Ziyarah, and a team that stays close.
            </p>

            <div className="animate-fade-up delay-300 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink
                href="#services"
                size="lg"
                variant="white"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Explore Our Services
              </ButtonLink>
              <ButtonLink
                href="/contact"
                size="lg"
                className="border border-white/25 bg-white/5 text-white backdrop-blur-sm hover:bg-white/12"
                variant="ghost"
              >
                Contact Us
              </ButtonLink>
            </div>

            <div className="mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-white/15 pt-6 sm:grid-cols-4 sm:gap-4">
              {trustPoints.map((point) => (
                <div key={point.label} className="flex items-center gap-2.5">
                  <point.icon className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span className="text-[0.72rem] font-medium leading-5 text-white/70">
                    {point.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 hidden max-w-xs self-end rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-md lg:block">
            <p className="font-display text-lg font-medium leading-7 text-white">
              &ldquo;And proclaim to mankind the Hajj…&rdquo;
            </p>
            <p className="mt-2 text-[0.68rem] uppercase tracking-[0.18em] text-white/60">
              Qur&rsquo;an 22:27
            </p>
            <div className="mt-4 h-px w-10 bg-gold/70" />
            <p className="mt-4 text-xs leading-6 text-white/55">
              A journey of faith deserves planning that feels calm, considered, and
              deeply human.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:py-9">
          {[
            { title: "Rooted in care", text: "Personal service, not a call centre." },
            { title: "Two holy cities", text: "Makkah & Madinah, thoughtfully connected." },
            { title: "Clear planning", text: "Sample itineraries shared upfront." },
            { title: "Family-friendly", text: "Pacing designed for every generation." },
          ].map((item, index) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="font-display text-sm font-semibold text-gold-deep">
                0{index + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-brand-deep">{item.title}</p>
                <p className="mt-0.5 text-xs leading-5 text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[1.75rem]">
              <Image
                src="/images/madinah-nabawi.jpg"
                alt="Aerial view of Masjid an-Nabawi in Madinah"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-8 -right-2 w-40 overflow-hidden rounded-2xl border-[5px] border-white shadow-xl sm:-right-6 sm:w-52">
              <div className="relative aspect-[4/5]">
                <Image
                  src="/images/kaaba-umrah.jpg"
                  alt="Pilgrims performing tawaf around the Kaaba"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -left-3 top-6 rounded-xl border border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:-left-5">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted">
                At the heart of it
              </p>
              <p className="mt-1 font-display text-base font-semibold text-brand-deep">
                Makkah &amp; Madinah
              </p>
            </div>
          </div>

          <div className="lg:pl-4">
            <SectionHeading
              eyebrow="Who we are"
              title={
                <>
                  A journey of faith,
                  <br />
                  handled with care.
                </>
              }
              description="MI International Travels And Tours is a Pakistan-based Umrah travel agency built around one simple idea: your pilgrimage should feel peaceful, not complicated."
            />
            <div className="prose-copy mt-5 text-sm leading-7 text-muted">
              <p>
                We work with families, first-time pilgrims, and returning guests to shape
                journeys that fit real life. That means honest guidance, comfortable
                accommodation, and a coordinator who knows your name — not just your
                booking number.
              </p>
              <p>
                Our detailed package catalogue and current pricing are shared privately
                inside the customer portal, so every recommendation is made for your group
                rather than a generic listing.
              </p>
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Personal journey planning",
                "Hotels close to the Haram",
                "Airport & intercity transfers",
                "Guidance before and during travel",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[0.82rem] font-medium text-ink">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-light text-brand">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink href="/about" rightIcon={<ArrowUpRight className="h-4 w-4" />}>
                Our story
              </ButtonLink>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-dark"
              >
                Speak with our team
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 bg-brand-mist/70 py-16 lg:py-24">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Why choose us"
              title="Everything you need, quietly arranged."
              description="The best travel support is the kind you barely notice. These are the details we take care of so you can stay present in the journey."
            />
            <ButtonLink
              href="/about"
              variant="outline"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="self-start lg:self-auto"
            >
              How we work
            </ButtonLink>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <article
                key={service.title}
                className="group relative overflow-hidden rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/20 hover:shadow-[0_24px_50px_-36px_rgba(6,61,45,0.45)]"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-light text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    <service.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-xs font-semibold text-muted">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-brand-deep">
                  {service.title}
                </h3>
                <p className="mt-2 text-[0.83rem] leading-6 text-muted">
                  {service.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="The journey"
              title="A considered rhythm, from arrival to return."
              description="No two pilgrims are the same. Still, a thoughtful journey tends to follow a familiar rhythm — one with space for worship, rest, and discovery."
            />
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/images/makkah-haram.jpg"
                alt="The Great Mosque of Makkah at golden hour"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/55 to-transparent" />
              <div className="absolute inset-x-5 bottom-5">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold">
                  Makkah · Madinah
                </p>
                <p className="mt-1.5 font-display text-xl font-medium text-white">
                  Space for what matters most.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-line bg-brand-mist/60 p-4">
              <Badge tone="gold" className="mt-0.5 shrink-0">
                Explore
              </Badge>
              <p className="text-xs leading-6 text-muted">
                Detailed packages and live sample pricing are available to registered
                customers inside the private portal.
              </p>
            </div>
          </div>

          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute bottom-8 left-[1.45rem] top-8 w-px bg-line sm:left-[1.7rem]"
            />
            <ol className="relative space-y-2">
              {journeySteps.map((step) => (
                <li key={step.step} className="relative flex gap-4 rounded-2xl p-3 sm:gap-5 sm:p-4">
                  <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-line bg-white text-brand shadow-sm sm:h-14 sm:w-14">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="pt-1">
                    <div className="flex items-center gap-3">
                      <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-gold-deep">
                        Step {step.step}
                      </span>
                      <span className="h-px w-6 bg-line" />
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-brand-deep">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-[0.84rem] leading-6 text-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-brand-mist/70 py-16 lg:py-24">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Gallery"
              title="Moments from the journey."
              description="A glimpse of the places, stays, and quiet moments that shape an Umrah experience."
            />
            <ButtonLink
              href="/gallery"
              variant="outline"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="self-start sm:self-auto"
            >
              View full gallery
            </ButtonLink>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                src: "/images/kaaba-hero.jpg",
                alt: "The Kaaba at Masjid al-Haram",
                caption: "Masjid al-Haram",
                className: "lg:col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto",
              },
              {
                src: "/images/madinah-nabawi.jpg",
                alt: "Masjid an-Nabawi in Madinah",
                caption: "Masjid an-Nabawi",
                className: "aspect-[4/3]",
              },
              {
                src: "/images/clock-tower.jpg",
                alt: "The Makkah Clock Royal Tower",
                caption: "Makkah Clock Tower",
                className: "aspect-[4/3]",
              },
              {
                src: "/images/hotel-2.jpg",
                alt: "A calm hotel room",
                caption: "Considered stays",
                className: "aspect-[4/3]",
              },
              {
                src: "/images/arafat.jpg",
                alt: "The plains of Arafat",
                caption: "Ziyarah & reflection",
                className: "aspect-[4/3]",
              },
            ].map((image) => (
              <Link
                key={image.src}
                href="/gallery"
                className={`group relative overflow-hidden rounded-2xl bg-brand-mist ${image.className}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                <p className="absolute inset-x-4 bottom-4 text-[0.72rem] font-semibold text-white">
                  {image.caption}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="In their words"
            title="Stories from the journey."
            description="Illustrative feedback prepared for this demonstration experience."
          />
          <Badge tone="gold">Demo testimonials</Badge>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {DEMO_TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_20px_45px_-40px_rgba(6,61,45,0.4)]"
            >
              <Quote className="h-6 w-6 text-gold" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 text-[0.86rem] leading-7 text-ink/80">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 border-t border-line pt-4">
                <p className="text-sm font-semibold text-brand-deep">{testimonial.name}</p>
                <p className="mt-0.5 text-xs text-muted">{testimonial.location}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-center text-[0.68rem] text-muted">
          Demonstration content only. Replace with verified customer reviews before launch.
        </p>
      </section>

      <section className="container-page pb-16 lg:pb-24">
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-brand-deep px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          <Image
            src="/images/madinah-nabawi-2.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/90 to-brand-deep/60" />
          <div className="relative max-w-2xl">
            <span className="eyebrow !text-gold">Begin your journey</span>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-[-0.02em] text-white sm:text-4xl lg:text-[2.85rem]">
              Let&rsquo;s plan a journey that feels personal.
            </h2>
            <p className="mt-4 max-w-xl text-[0.92rem] leading-7 text-white/65">
              Tell us who is travelling, when you hope to go, and what matters most. Our
              team will help you take the next step with clarity.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/contact" size="lg" variant="white" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Contact our team
              </ButtonLink>
              <ButtonLink
                href="/signup"
                size="lg"
                variant="ghost"
                className="border border-white/20 text-white hover:bg-white/10"
              >
                Create a customer account
              </ButtonLink>
            </div>
            <p className="mt-6 text-[0.68rem] leading-5 text-white/35">
              Demonstration website · {formatDate("2026-12-05")} · No real bookings are
              processed.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
