import type { GalleryImage } from "@/lib/types";

export const GALLERY_IMAGES: GalleryImage[] = [
  {
    src: "/images/kaaba-hero.jpg",
    alt: "The Kaaba at Masjid al-Haram surrounded by pilgrims",
    caption: "Masjid al-Haram, Makkah",
    category: "Makkah",
  },
  {
    src: "/images/makkah-haram.jpg",
    alt: "A wide view of the Great Mosque of Makkah",
    caption: "The Great Mosque at golden hour",
    category: "Makkah",
  },
  {
    src: "/images/clock-tower.jpg",
    alt: "The Makkah Clock Royal Tower overlooking the Haram",
    caption: "Clock Tower, Makkah",
    category: "Makkah",
  },
  {
    src: "/images/kaaba-umrah.jpg",
    alt: "The Kaaba during an Umrah tawaf",
    caption: "Tawaf around the Kaaba",
    category: "Makkah",
  },
  {
    src: "/images/arafat.jpg",
    alt: "Pilgrims travelling across the plains of Arafat",
    caption: "The plains of Arafat",
    category: "Makkah",
  },
  {
    src: "/images/madinah-nabawi.jpg",
    alt: "Aerial view of Masjid an-Nabawi in Madinah",
    caption: "Masjid an-Nabawi from above",
    category: "Madinah",
  },
  {
    src: "/images/madinah-nabawi-2.jpg",
    alt: "The green dome of the Prophet's Mosque in Madinah",
    caption: "The Green Dome, Madinah",
    category: "Madinah",
  },
  {
    src: "/images/hotel-1.jpg",
    alt: "A luxury hotel pool surrounded by palm trees",
    caption: "Comfortable accommodation",
    category: "Hotels",
  },
  {
    src: "/images/hotel-2.jpg",
    alt: "A modern hotel bedroom with warm lighting",
    caption: "Restful rooms after a day of worship",
    category: "Hotels",
  },
  {
    src: "/images/hotel-3.jpg",
    alt: "A spacious hotel suite interior",
    caption: "Space to unwind",
    category: "Hotels",
  },
  {
    src: "/images/hotel-4.jpg",
    alt: "A resort pool at a premium hotel",
    caption: "Premium hotel facilities",
    category: "Hotels",
  },
  {
    src: "/images/hotel-5.jpg",
    alt: "A calm, elegantly furnished hotel lounge",
    caption: "Thoughtful hotel interiors",
    category: "Hotels",
  },
  {
    src: "/images/travel-1.jpg",
    alt: "Airplane wing above the clouds at sunset",
    caption: "The journey begins",
    category: "Journey",
  },
  {
    src: "/images/travel-2.jpg",
    alt: "An aircraft flying through a blue sky",
    caption: "Direct and connecting flights",
    category: "Journey",
  },
  {
    src: "/images/travel-3.jpg",
    alt: "A scenic landscape seen while travelling",
    caption: "A journey of reflection",
    category: "Journey",
  },
  {
    src: "/images/travel-4.jpg",
    alt: "Travel documents and a map laid out for planning",
    caption: "Every detail, thoughtfully planned",
    category: "Journey",
  },
];

export const GALLERY_CATEGORIES = ["All", "Makkah", "Madinah", "Hotels", "Journey"] as const;
