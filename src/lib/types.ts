export type Role = "customer" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  createdAt: string;
}

export interface DemoAccount extends AuthUser {
  /** Demo-only credential. Never persisted to browser storage. */
  password: string;
}

export type PackageCategory =
  | "Economy"
  | "Standard"
  | "Premium"
  | "Family"
  | "Short Stay"
  | "Extended";

export interface HotelInfo {
  name: string;
  rating: string;
  distance: string;
  roomType: string;
  nights: number;
}

export interface UmrahPackage {
  id: string;
  slug: string;
  name: string;
  category: PackageCategory;
  image: string;
  gallery: string[];
  durationDays: number;
  pricePkr: number;
  departureDate: string;
  returnDate: string;
  makkahHotel: HotelInfo;
  madinahHotel: HotelInfo;
  shortDescription: string;
  description: string;
  transport: string;
  flight: string;
  inclusions: string[];
  exclusions: string[];
  available: boolean;
  featured?: boolean;
}

export type PackageInput = Omit<UmrahPackage, "id" | "slug">;

export type BookingStatus = "Pending" | "Approved" | "Rejected" | "Completed";

export interface Booking {
  id: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  whatsapp: string;
  travellers: number;
  packageId: string;
  packageName: string;
  departureDate: string;
  notes?: string;
  submittedAt: string;
  status: BookingStatus;
  /**
   * Sensitive document values are held in memory only for this demo.
   * They are removed by `toPersistedBooking` before anything touches storage.
   */
  cnic?: string;
  passport?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  registeredAt: string;
}

export interface NewBookingInput {
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  whatsapp: string;
  cnic: string;
  passport: string;
  travellers: number;
  packageId: string;
  departureDate: string;
  notes?: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  category: "Makkah" | "Madinah" | "Hotels" | "Journey";
}
