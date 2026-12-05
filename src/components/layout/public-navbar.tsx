"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, UserRound, ArrowUpRight, LogOut } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { useAuth } from "@/lib/auth/auth-provider";
import { PUBLIC_NAV_LINKS } from "@/lib/constants";
import { cn, initials } from "@/lib/utils";

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  // The drawer closes automatically when the route changes.
  const open = menuPath === pathname;

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleSignOut() {
    signOut();
    setMenuPath(null);
    router.push("/");
  }

  const dashboardHref = user?.role === "admin" ? "/admin" : "/portal";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled || open
          ? "border-line bg-white/92 shadow-[0_10px_30px_-24px_rgba(6,61,45,0.5)] backdrop-blur-xl"
          : "border-transparent bg-white/70 backdrop-blur-md",
      )}
    >
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
        <Logo />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-[0.84rem] font-semibold transition-colors",
                  active ? "text-brand" : "text-ink/70 hover:text-brand",
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-brand" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-ink transition-colors hover:border-brand/30 hover:bg-brand-mist"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-[0.62rem] font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
                <UserRound className="h-3.5 w-3.5 text-brand" />
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                leftIcon={<LogOut className="h-3.5 w-3.5" />}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">
                Sign in
              </ButtonLink>
              <ButtonLink
                href="/contact"
                size="sm"
                rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              >
                Plan your Umrah
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink transition-colors hover:bg-brand-mist lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuPath(open ? null : pathname)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="animate-soft-in border-t border-line bg-white lg:hidden"
        >
          <div className="container-page space-y-1 py-4">
            <nav aria-label="Mobile navigation" className="space-y-1">
              {PUBLIC_NAV_LINKS.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                      active ? "bg-brand-light text-brand" : "text-ink/75 hover:bg-brand-mist",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 grid gap-2 border-t border-line pt-4">
              {user ? (
                <>
                  <ButtonLink href={dashboardHref} leftIcon={<UserRound className="h-4 w-4" />}>
                    {user.role === "admin" ? "Admin dashboard" : "My customer portal"}
                  </ButtonLink>
                  <Button
                    variant="outline"
                    onClick={handleSignOut}
                    leftIcon={<LogOut className="h-4 w-4" />}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <ButtonLink href="/login" variant="outline">
                    Sign in
                  </ButtonLink>
                  <ButtonLink href="/signup">Create an account</ButtonLink>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
