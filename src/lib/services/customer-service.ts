import type { AuthUser, Booking, Customer } from "@/lib/types";

/**
 * Customer aggregation is separated from the UI so a database-backed
 * implementation can replace it without changing dashboard components.
 */
export function mergeCustomersWithAccount(
  customers: Customer[],
  user: AuthUser,
): Customer[] {
  const exists = customers.some(
    (customer) => customer.email.toLowerCase() === user.email.toLowerCase(),
  );
  if (exists) return customers;

  return [
    ...customers,
    {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      registeredAt: user.createdAt,
    },
  ];
}

export interface CustomerRow extends Customer {
  bookingCount: number;
  totalTravellers: number;
  lastBookingAt?: string;
}

export function buildCustomerRows(customers: Customer[], bookings: Booking[]): CustomerRow[] {
  return customers
    .map((customer) => {
      const related = bookings.filter(
        (booking) =>
          booking.userId === customer.id ||
          booking.email.toLowerCase() === customer.email.toLowerCase(),
      );
      const sorted = [...related].sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
      );

      return {
        ...customer,
        bookingCount: related.length,
        totalTravellers: related.reduce((sum, booking) => sum + booking.travellers, 0),
        lastBookingAt: sorted[0]?.submittedAt,
      };
    })
    .sort((a, b) => b.bookingCount - a.bookingCount);
}
