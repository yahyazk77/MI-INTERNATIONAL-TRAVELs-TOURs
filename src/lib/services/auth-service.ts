import type { AuthUser, DemoAccount } from "@/lib/types";
import { makeId } from "@/lib/utils";
import { readStorage, removeStorage, writeStorage, STORAGE_KEYS } from "./storage";

/**
 * MOCK AUTHENTICATION — FRONTEND DEMO ONLY.
 *
 * This module is deliberately isolated so it can be replaced by a real
 * authentication provider later. Passwords below exist only in demo source
 * code. They are never written to localStorage, cookies, or any persistence
 * layer. Only the signed-in user's public profile is persisted.
 */

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr_admin",
    name: "MI Administrator",
    email: "admin@gmail.com",
    password: "password",
    role: "admin",
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "usr_client",
    name: "Ayesha Siddiqui",
    email: "client@gmail.com",
    password: "password",
    role: "customer",
    phone: "+92 300 0000000",
    createdAt: "2026-01-15T09:00:00Z",
  },
];

/** In-memory registry for demo signups. Intentionally not persisted. */
const registeredAccounts: DemoAccount[] = [];

const SESSION_ERROR = "We could not find an account with those details.";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function withoutPassword(account: DemoAccount): AuthUser {
  const { password: _password, ...user } = account;
  void _password;
  return user;
}

export function signIn(email: string, password: string): AuthUser {
  const normalized = normalizeEmail(email);
  const account = [...DEMO_ACCOUNTS, ...registeredAccounts].find(
    (candidate) => candidate.email.toLowerCase() === normalized,
  );

  if (!account || account.password !== password) {
    throw new Error(SESSION_ERROR);
  }

  return withoutPassword(account);
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
}

export function signUp(input: SignUpInput): AuthUser {
  const normalized = normalizeEmail(input.email);
  const exists = [...DEMO_ACCOUNTS, ...registeredAccounts].some(
    (account) => account.email.toLowerCase() === normalized,
  );

  if (exists) {
    throw new Error("An account with this email already exists. Try signing in instead.");
  }

  const account: DemoAccount = {
    id: makeId("usr"),
    name: input.name.trim(),
    email: normalized,
    password: input.password,
    role: "customer",
    createdAt: new Date().toISOString(),
  };

  registeredAccounts.push(account);
  return withoutPassword(account);
}

export function loadSession(): AuthUser | null {
  const stored = readStorage<AuthUser | null>(STORAGE_KEYS.session, null);
  if (!stored || !stored.id || !stored.email || !stored.role) return null;
  return stored;
}

export function persistSession(user: AuthUser): void {
  // Only non-sensitive profile fields are written here. Never credentials.
  const session: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    createdAt: user.createdAt,
  };
  writeStorage(STORAGE_KEYS.session, session);
}

export function clearSession(): void {
  removeStorage(STORAGE_KEYS.session);
}

export function getDemoAccounts(): ReadonlyArray<Pick<DemoAccount, "role" | "email" | "password">> {
  return DEMO_ACCOUNTS.map(({ role, email, password }) => ({ role, email, password }));
}
