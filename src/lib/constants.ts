export const SITE_NAME = "MI International Travels And Tours";
export const SITE_SHORT_NAME = "MI International";
export const SITE_TAGLINE = "Your Trusted Partner for a Blessed Umrah Journey.";

export const SITE_DESCRIPTION =
  "MI International Travels And Tours creates thoughtfully arranged Umrah journeys with trusted guidance, comfortable stays near the Haram, and personal care from departure to return.";

export const CONTACT = {
  phone: "+92 3XX XXXXXXX",
  whatsapp: "+92 3XX XXXXXXX",
  email: "hello@miinternationaltravels.example",
  office: "Office address to be updated — [City], Pakistan",
  hours: "Monday–Saturday · 10:00 AM – 7:00 PM (placeholder)",
  instagramHandle: "@miinternationaltravels",
};

export const DEMO_DISCLAIMER =
  "Demonstration website. Packages, prices, dates, hotels, reviews, and availability are sample data only and are not confirmed offers.";

/** Static copyright year keeps prerendering deterministic. Update when launching. */
export const COPYRIGHT_YEAR = 2026;

export const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const CUSTOMER_NAV_LINKS = [
  { href: "/portal", label: "Dashboard" },
  { href: "/portal/packages", label: "Book Your Umrah" },
  { href: "/portal/bookings", label: "My Bookings" },
  { href: "/portal/profile", label: "My Profile" },
] as const;

export const ADMIN_NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/customers", label: "Customers" },
] as const;
