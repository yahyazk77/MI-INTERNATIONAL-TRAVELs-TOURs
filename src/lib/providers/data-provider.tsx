"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  Booking,
  BookingStatus,
  Customer,
  NewBookingInput,
  PackageInput,
  UmrahPackage,
} from "@/lib/types";
import { DEMO_PACKAGES } from "@/lib/data/packages";
import { DEMO_BOOKINGS, DEMO_CUSTOMERS } from "@/lib/data/customers";
import {
  createBooking as createBookingRecord,
  toPersistedBooking,
  updateBookingStatus as updateStatus,
} from "@/lib/services/booking-service";
import {
  createPackage as createPackageRecord,
  removePackage,
  togglePackageAvailability,
  updatePackage as updatePackageRecord,
} from "@/lib/services/package-service";
import { readStorage, writeStorage, STORAGE_KEYS } from "@/lib/services/storage";
import { createStore } from "@/lib/store/external-store";
import { useIsClient } from "@/lib/hooks/use-is-client";

interface DataContextValue {
  packages: UmrahPackage[];
  bookings: Booking[];
  customers: Customer[];
  ready: boolean;
  addPackage: (input: PackageInput) => UmrahPackage;
  updatePackage: (id: string, input: PackageInput) => void;
  deletePackage: (id: string) => void;
  togglePackage: (id: string) => void;
  createBooking: (input: NewBookingInput) => Booking;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (
    id: string,
    patch: Partial<Pick<Customer, "name" | "phone">>,
  ) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

function loadPackages(): UmrahPackage[] {
  const stored = readStorage<UmrahPackage[] | null>(STORAGE_KEYS.packages, null);
  if (!Array.isArray(stored)) return DEMO_PACKAGES;
  return stored.filter(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.pricePkr === "number",
  );
}

function loadBookings(): Booking[] {
  const stored = readStorage<Booking[] | null>(STORAGE_KEYS.bookings, null);
  if (!Array.isArray(stored)) return DEMO_BOOKINGS;
  return stored.map((booking) => toPersistedBooking(booking));
}

function loadCustomers(): Customer[] {
  const stored = readStorage<Customer[] | null>(STORAGE_KEYS.customers, null);
  if (!Array.isArray(stored)) return DEMO_CUSTOMERS;
  return stored.filter(
    (item) => item && typeof item.id === "string" && typeof item.email === "string",
  );
}

const packageStore = createStore<UmrahPackage[]>({
  client: loadPackages,
  server: () => DEMO_PACKAGES,
});

const bookingStore = createStore<Booking[]>({
  client: loadBookings,
  server: () => DEMO_BOOKINGS,
});

const customerStore = createStore<Customer[]>({
  client: loadCustomers,
  server: () => DEMO_CUSTOMERS,
});

export function DataProvider({ children }: { children: ReactNode }) {
  const packages = useSyncExternalStore(
    packageStore.subscribe,
    packageStore.getSnapshot,
    packageStore.getServerSnapshot,
  );
  const bookings = useSyncExternalStore(
    bookingStore.subscribe,
    bookingStore.getSnapshot,
    bookingStore.getServerSnapshot,
  );
  const customers = useSyncExternalStore(
    customerStore.subscribe,
    customerStore.getSnapshot,
    customerStore.getServerSnapshot,
  );
  const isClient = useIsClient();

  // Persist every mutation. Sensitive CNIC / passport fields are stripped.
  useEffect(() => {
    if (!isClient) return;
    writeStorage(STORAGE_KEYS.packages, packages);
  }, [packages, isClient]);

  useEffect(() => {
    if (!isClient) return;
    writeStorage(STORAGE_KEYS.bookings, bookings.map(toPersistedBooking));
  }, [bookings, isClient]);

  useEffect(() => {
    if (!isClient) return;
    writeStorage(STORAGE_KEYS.customers, customers);
  }, [customers, isClient]);

  // Keep other tabs of the demo in sync.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEYS.packages) packageStore.set(loadPackages());
      if (event.key === STORAGE_KEYS.bookings) bookingStore.set(loadBookings());
      if (event.key === STORAGE_KEYS.customers) customerStore.set(loadCustomers());
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const addPackage = useCallback((input: PackageInput) => {
    const nextPackage = createPackageRecord(input);
    packageStore.set((current) => [nextPackage, ...current]);
    return nextPackage;
  }, []);

  const updatePackage = useCallback((id: string, input: PackageInput) => {
    packageStore.set((current) => updatePackageRecord(current, id, input));
  }, []);

  const deletePackage = useCallback((id: string) => {
    packageStore.set((current) => removePackage(current, id));
  }, []);

  const togglePackage = useCallback((id: string) => {
    packageStore.set((current) => togglePackageAvailability(current, id));
  }, []);

  const createBooking = useCallback((input: NewBookingInput) => {
    const created = createBookingRecord(
      input,
      packageStore.getSnapshot(),
      bookingStore.getSnapshot(),
    );
    bookingStore.set((current) => [created, ...current]);
    return created;
  }, []);

  const updateBookingStatus = useCallback((id: string, status: BookingStatus) => {
    bookingStore.set((current) => updateStatus(current, id, status));
  }, []);

  const addCustomer = useCallback((customer: Customer) => {
    customerStore.set((current) => {
      const exists = current.some(
        (item) => item.email.toLowerCase() === customer.email.toLowerCase(),
      );
      return exists ? current : [...current, customer];
    });
  }, []);

  const updateCustomer = useCallback(
    (id: string, patch: Partial<Pick<Customer, "name" | "phone">>) => {
      customerStore.set((current) =>
        current.map((customer) =>
          customer.id === id ? { ...customer, ...patch } : customer,
        ),
      );
    },
    [],
  );

  const value = useMemo<DataContextValue>(
    () => ({
      packages,
      bookings,
      customers,
      ready: isClient,
      addPackage,
      updatePackage,
      deletePackage,
      togglePackage,
      createBooking,
      updateBookingStatus,
      addCustomer,
      updateCustomer,
    }),
    [
      packages,
      bookings,
      customers,
      isClient,
      addPackage,
      updatePackage,
      deletePackage,
      togglePackage,
      createBooking,
      updateBookingStatus,
      addCustomer,
      updateCustomer,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider.");
  }
  return context;
}
