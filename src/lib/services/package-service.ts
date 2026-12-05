import type { PackageCategory, PackageInput, UmrahPackage } from "@/lib/types";
import { makeId, slugify } from "@/lib/utils";

export interface PackageFilters {
  query: string;
  category: PackageCategory | "All";
}

export function filterPackages(
  packages: UmrahPackage[],
  filters: PackageFilters,
): UmrahPackage[] {
  const query = filters.query.trim().toLowerCase();

  return packages.filter((item) => {
    const matchesCategory =
      filters.category === "All" || item.category === filters.category;
    if (!matchesCategory) return false;
    if (!query) return true;

    return [
      item.name,
      item.category,
      item.shortDescription,
      item.makkahHotel.name,
      item.madinahHotel.name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

export function getPackageById(
  packages: UmrahPackage[],
  id: string,
): UmrahPackage | undefined {
  return packages.find((item) => item.id === id);
}

export function createPackage(input: PackageInput): UmrahPackage {
  const id = makeId("pkg");
  return {
    ...input,
    id,
    slug: `${slugify(input.name)}-${id.slice(-4).toLowerCase()}`,
  };
}

export function updatePackage(
  packages: UmrahPackage[],
  id: string,
  input: PackageInput,
): UmrahPackage[] {
  return packages.map((item) =>
    item.id === id
      ? {
          ...item,
          ...input,
          slug: `${slugify(input.name)}-${item.id.slice(-4).toLowerCase()}`,
        }
      : item,
  );
}

export function removePackage(packages: UmrahPackage[], id: string): UmrahPackage[] {
  return packages.filter((item) => item.id !== id);
}

export function togglePackageAvailability(
  packages: UmrahPackage[],
  id: string,
): UmrahPackage[] {
  return packages.map((item) =>
    item.id === id ? { ...item, available: !item.available } : item,
  );
}

export function defaultPackageInput(): PackageInput {
  return {
    name: "",
    category: "Standard",
    image: "/images/kaaba-hero.jpg",
    gallery: ["/images/kaaba-hero.jpg", "/images/hotel-2.jpg", "/images/madinah-nabawi.jpg"],
    durationDays: 14,
    pricePkr: 350000,
    departureDate: "2027-01-15",
    returnDate: "2027-01-29",
    makkahHotel: {
      name: "",
      rating: "4-star",
      distance: "",
      roomType: "Double sharing",
      nights: 7,
    },
    madinahHotel: {
      name: "",
      rating: "4-star",
      distance: "",
      roomType: "Double sharing",
      nights: 6,
    },
    shortDescription: "",
    description: "",
    transport: "",
    flight: "",
    inclusions: [],
    exclusions: [],
    available: true,
    featured: false,
  };
}
