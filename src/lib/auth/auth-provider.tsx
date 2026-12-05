"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { AuthUser } from "@/lib/types";
import {
  clearSession,
  loadSession,
  persistSession,
  signIn as authSignIn,
  signUp as authSignUp,
  type SignUpInput,
} from "@/lib/services/auth-service";
import { createStore } from "@/lib/store/external-store";
import { useIsClient } from "@/lib/hooks/use-is-client";

interface AuthContextValue {
  user: AuthUser | null;
  isHydrating: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (input: SignUpInput) => Promise<AuthUser>;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<AuthUser, "name" | "phone">>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const sessionStore = createStore<AuthUser | null>({
  client: loadSession,
  server: () => null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getSnapshot,
    sessionStore.getServerSnapshot,
  );
  const isClient = useIsClient();

  const signIn = useCallback(async (email: string, password: string) => {
    await wait(450);
    const nextUser = authSignIn(email, password);
    persistSession(nextUser);
    sessionStore.set(nextUser);
    return nextUser;
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    await wait(550);
    const nextUser = authSignUp(input);
    persistSession(nextUser);
    sessionStore.set(nextUser);
    return nextUser;
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    sessionStore.set(null);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<AuthUser, "name" | "phone">>) => {
      const current = sessionStore.getSnapshot();
      if (!current) return;
      const next = { ...current, ...patch };
      persistSession(next);
      sessionStore.set(next);
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      // The session lives in localStorage, so it is only trustworthy once the
      // client snapshot is active.
      isHydrating: !isClient,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
      updateProfile,
    }),
    [user, isClient, signIn, signUp, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
