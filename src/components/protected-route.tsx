"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { LoadingState } from "@/components/ui/feedback";
import type { Role } from "@/lib/types";

/**
 * Client-side demo route guard. Presentation only — never production security.
 *
 * Children stay mounted (hidden while the session resolves) so the route can be
 * prerendered with Cache Components enabled. The redirect happens after the
 * demo session is restored from localStorage.
 */
export function ProtectedRoute({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const { user, isHydrating } = useAuth();
  const router = useRouter();
  const authorized = Boolean(user && user.role === role);

  useEffect(() => {
    if (isHydrating) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== role) {
      router.replace(user.role === "admin" ? "/admin" : "/portal");
    }
  }, [isHydrating, user, role, router]);

  return (
    <>
      <div className={authorized ? undefined : "invisible"} aria-hidden={!authorized}>
        {children}
      </div>

      {!authorized ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-white">
          <LoadingState
            label={
              isHydrating
                ? "Preparing your secure demo session…"
                : "Redirecting you to the right dashboard…"
            }
          />
        </div>
      ) : null}
    </>
  );
}
