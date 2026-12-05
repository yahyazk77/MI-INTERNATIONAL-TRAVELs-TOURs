import type {
  Booking,
  BookingStatus,
  Customer,
  NewBookingInput,
  UmrahPackage,
} from "@/lib/types";
import { bookingReference } from "@/lib/utils";

/**
 * Booking operations are kept independent of React so they can be replaced by
 * API/database calls later. The mock implementation never sends data anywhere.
 */

export function createBooking(
  input: NewBookingInput,
  packages: UmrahPackage[],
  existingBookings: Booking[] = [],
): Booking {
  const selectedPackage = packages.find((item) => item.id === input.packageId);
  if (!selectedPackage) {
    throw new Error("The selected package is no longer available.");
  }
  if (!selectedPackage.available) {
    throw new Error("This package is currently unavailable. Please choose another journey.");
  }

  const existingIds = new Set(existingBookings.map((booking) => booking.id));
  let id = bookingReference();
  while (existingIds.has(id)) {
    id = bookingReference();
  }

  return {
    id,
    userId: input.userId,
    customerName: input.customerName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    whatsapp: input.whatsapp.trim(),
    travellers: input.travellers,
    packageId: input.packageId,
    packageName: selectedPackage.name,
    departureDate: input.departureDate,
    notes: input.notes?.trim() || undefined,
    submittedAt: new Date().toISOString(),
    status: "Pending",
    cnic: input.cnic.trim(),
    passport: input.passport.trim().toUpperCase(),
  };
}

/**
 * Sensitive documents (CNIC / passport) must never be persisted in the browser.
 * This function strips them before data reaches localStorage.
 */
export function toPersistedBooking(booking: Booking): Booking {
  const { cnic: _cnic, passport: _passport, ...safe } = booking;
  void _cnic;
  void _passport;
  return safe;
}

export function sortBookingsNewest(bookings: Booking[]): Booking[] {
  return [...bookings].sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );
}

export function updateBookingStatus(
  bookings: Booking[],
  id: string,
  status: BookingStatus,
): Booking[] {
  return bookings.map((booking) => (booking.id === id ? { ...booking, status } : booking));
}

export interface BookingFilters {
  query: string;
  status: BookingStatus | "All";
}

export function filterBookings(bookings: Booking[], filters: BookingFilters): Booking[] {
  const query = filters.query.trim().toLowerCase();

  return bookings.filter((booking) => {
    if (filters.status !== "All" && booking.status !== filters.status) return false;
    if (!query) return true;
    return [
      booking.id,
      booking.customerName,
      booking.email,
      booking.packageName,
      booking.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

export interface BookingStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  completed: number;
  travellers: number;
}

export function getBookingStats(bookings: Booking[]): BookingStats {
  return bookings.reduce<BookingStats>(
    (stats, booking) => {
      stats.total += 1;
      stats.travellers += booking.travellers;
      if (booking.status === "Pending") stats.pending += 1;
      if (booking.status === "Approved") stats.approved += 1;
      if (booking.status === "Rejected") stats.rejected += 1;
      if (booking.status === "Completed") stats.completed += 1;
      return stats;
    },
    { total: 0, pending: 0, approved: 0, rejected: 0, completed: 0, travellers: 0 },
  );
}

export function getCustomerBookingCount(bookings: Booking[], customer: Customer): number {
  return bookings.filter(
    (booking) =>
      booking.userId === customer.id ||
      booking.email.toLowerCase() === customer.email.toLowerCase(),
  ).length;
}

export function getRecentBookings(bookings: Booking[], limit = 5): Booking[] {
  return sortBookingsNewest(bookings).slice(0, limit);
}
