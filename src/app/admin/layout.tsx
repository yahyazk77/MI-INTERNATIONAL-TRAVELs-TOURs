import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { ProtectedRoute } from "@/components/protected-route";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminTopbar } from "@/components/layout/admin-topbar";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Admin | MI International Travels And Tours",
  },
  description: "Private admin workspace for MI International Travels And Tours.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute role="admin">
      <div className="min-h-screen bg-[#f3f7f5]">
        <Suspense
          fallback={
            <>
              <aside
                className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-brand-deep lg:block"
                aria-hidden="true"
              />
              <div className="h-16 border-b border-line bg-white lg:hidden" aria-hidden="true" />
            </>
          }
        >
          <AdminSidebar />
        </Suspense>
        <div className="lg:pl-72">
          <AdminTopbar />
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
          <footer className="px-4 py-6 text-[0.66rem] leading-5 text-muted sm:px-6 lg:px-8">
            Admin workspace · Frontend demonstration · Package and booking changes are
            stored only in this browser.
          </footer>
        </div>
      </div>
    </ProtectedRoute>
  );
}
