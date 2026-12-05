export interface DemoTestimonial {
  quote: string;
  name: string;
  location: string;
}

/**
 * All testimonials are clearly labelled demonstration content.
 * Replace with verified client reviews once a booking system is connected.
 */
export const DEMO_TESTIMONIALS: DemoTestimonial[] = [
  {
    quote:
      "From the first phone call to our return flight, everything felt considered. The hotels were clean and close to the Haram, and the coordinator was always reachable. It allowed our family to focus on the journey itself.",
    name: "Demo reviewer — Ayesha S.",
    location: "Lahore · Family Umrah",
  },
  {
    quote:
      "The Ziyarah days were the highlight for me. Our guide shared the history with so much care, and the pace never felt rushed. Even as a first-time pilgrim I felt completely at ease.",
    name: "Demo reviewer — Ahmed R.",
    location: "Karachi · Standard Umrah",
  },
  {
    quote:
      "I had limited leave, so the short stay package was exactly what I needed. Clear instructions, punctual transfers, and a genuinely helpful team throughout. A beautifully organised experience.",
    name: "Demo reviewer — Zainab I.",
    location: "Islamabad · Short Stay Umrah",
  },
];
