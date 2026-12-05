"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  UsersRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { useAuth } from "@/lib/auth/auth-provider";
import { ADMIN_NAV_LINKS } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";

const icons = [LayoutDashboard, PackageSearch, CalendarCheck2, UsersRound];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();

  function handleSignOut() {
    onNavigate?.();
    signOut();
    router.push("/login");
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-6 pt-6">
        <Logo tone="light" href="/admin" />
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.58rem] font-bold uppercase tracking-[0.2em] text-gold">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          Admin workspace
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3">
        {ADMIN_NAV_LINKS.map((link, index) => {
          const Icon = icons[index] ?? LayoutDashboard;
          const active =
            link.href === "/admin"
              ? pathname === "/admin" || pathname === "/admin/packages/new"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all",
                active
                  ? "bg-white text-brand-deep shadow-sm"
                  : "text-white/65 hover:bg-white/8 hover:text-white",
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              {link.label}
              {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand" /> : null}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 px-3 pb-5">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl border border-white/10 px-3.5 py-3 text-xs font-semibold text-white/65 transition-colors hover:bg-white/5 hover:text-white"
        >
          View public website
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[0.65rem] font-bold text-white">
              {user ? initials(user.name) : "MI"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {user?.name ?? "Administrator"}
              </p>
              <p className="truncate text-[0.62rem] text-white/60">{user?.email ?? ""}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/8 py-2 text-[0.7rem] font-semibold text-white/70 transition-colors hover:bg-white/12 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  // The drawer closes automatically when the route changes.
  const open = menuPath === pathname;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-brand-deep lg:block">
        <SidebarContent />
      </aside>

      <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2.5">
          <Logo href="/admin" />
          <span className="rounded-full bg-brand-light px-2 py-1 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-brand">
            Admin
          </span>
        </div>
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:bg-brand-mist"
          aria-expanded={open}
          aria-controls="admin-drawer"
          aria-label={open ? "Close admin menu" : "Open admin menu"}
          onClick={() => setMenuPath(pathname)}
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-brand-deep/55 backdrop-blur-[2px]"
            aria-label="Close admin menu"
            onClick={() => setMenuPath(null)}
          />
          <div
            id="admin-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="animate-soft-in absolute inset-y-0 left-0 flex w-[18.5rem] max-w-[86vw] flex-col bg-brand-deep shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setMenuPath(null)}
              aria-label="Close admin menu"
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setMenuPath(null)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
