export const STORAGE_KEYS = {
  session: "mi_demo_session_v1",
  packages: "mi_demo_packages_v1",
  bookings: "mi_demo_bookings_v1",
  customers: "mi_demo_customers_v1",
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable (private mode, quota). The demo keeps working
    // from in-memory state; nothing here is required for the UI to function.
  }
}

export function removeStorage(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage failures in the frontend demo.
  }
}
