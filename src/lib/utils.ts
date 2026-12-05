import type { BookingStatus } from "@/lib/types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatPkr(amount: number): string {
  return `PKR ${new Intl.NumberFormat("en-US").format(amount)}`;
}

/** Deterministic date-only formatting that avoids timezone shifts. */
export function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function statusTone(status: BookingStatus): string {
  switch (status) {
    case "Approved":
      return "bg-emerald-50 text-emerald-800 ring-emerald-600/20";
    case "Rejected":
      return "bg-rose-50 text-rose-700 ring-rose-600/20";
    case "Completed":
      return "bg-sky-50 text-sky-800 ring-sky-600/20";
    default:
      return "bg-amber-50 text-amber-800 ring-amber-600/20";
  }
}

export function makeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${random}${time}`;
}

export function bookingReference(): string {
  const year = new Date().getFullYear();
  const sequence = Math.floor(1000 + Math.random() * 9000);
  return `MI-${year}-${sequence}`;
}
