"use client";

import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { initials } from "@/lib/utils";

export function AdminTopbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-6 backdrop-blur-xl lg:flex lg:px-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-brand">
          <ShieldCheck className="h-3.5 w-3.5" />
          Admin workspace
        </span>
        <span className="text-[0.7rem] text-muted">Demo data · Local browser session</span>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-muted transition-colors hover:text-brand"
        >
          Public website
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center gap-2.5 border-l border-line pl-4">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[0.65rem] font-bold text-white">
            {user ? initials(user.name) : "MI"}
          </span>
          <div className="max-w-40">
            <p className="truncate text-xs font-semibold text-ink">
              {user?.name ?? "Administrator"}
            </p>
            <p className="truncate text-[0.62rem] text-muted">{user?.email ?? ""}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
