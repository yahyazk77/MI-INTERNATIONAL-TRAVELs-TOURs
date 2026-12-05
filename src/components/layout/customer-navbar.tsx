"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-provider";
import { CUSTOMER_NAV_LINKS } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";

const icons = [LayoutDashboard, Compass, CalendarCheck2, UserRound];

export function CustomerNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  // The drawer closes automatically when the route changes.
  const open = menuPath === pathname;

  function handleSignOut() {
    signOut();
    setMenuPath(null);
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        <div className="flex items-center gap-3">
          <Logo href="/portal" />
          <span className="hidden rounded-full bg-brand-light px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-brand sm:inline-flex">
            Customer
          </span>
        </div>

        <nav aria-label="Customer portal navigation" className="hidden items-center gap-0.5 lg:flex">
          {CUSTOMER_NAV_LINKS.map((link, index) => {
            const Icon = icons[index] ?? Compass;
            const active =
              link.href === "/portal"
                ? pathname === "/portal"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[0.82rem] font-semibold transition-colors",
                  active
                    ? "bg-brand-light text-brand"
                    : "text-ink/65 hover:bg-brand-mist hover:text-brand",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <div className="mr-1 flex items-center gap-2.5 border-r border-line pr-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[0.65rem] font-bold text-white">
              {user ? initials(user.name) : "MI"}
            </span>
            <div className="max-w-36">
              <p className="truncate text-xs font-semibold text-ink">{user?.name ?? "Guest"}</p>
              <p className="truncate text-[0.65rem] text-muted">{user?.email ?? ""}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
          >
            Logout
          </Button>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:bg-brand-mist lg:hidden"
          aria-expanded={open}
          aria-controls="customer-mobile-menu"
          aria-label={open ? "Close customer menu" : "Open customer menu"}
          onClick={() => setMenuPath(open ? null : pathname)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="customer-mobile-menu"
          className="animate-soft-in border-t border-line bg-white lg:hidden"
        >
          <div className="space-y-1 px-4 py-4 sm:px-6">
            <div className="mb-3 flex items-center gap-3 rounded-2xl bg-brand-mist p-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-xs font-bold text-white">
                {user ? initials(user.name) : "MI"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
            </div>
            {CUSTOMER_NAV_LINKS.map((link, index) => {
              const Icon = icons[index] ?? Compass;
              const active =
                link.href === "/portal"
                  ? pathname === "/portal"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                    active ? "bg-brand-light text-brand" : "text-ink/75 hover:bg-brand-mist",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
