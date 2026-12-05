import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { ProtectedRoute } from "@/components/protected-route";
import { CustomerNavbar } from "@/components/layout/customer-navbar";
import { DEMO_DISCLAIMER } from "@/lib/constants";

export const metadata: Metadata = {
  title: {
    default: "Customer Portal",
    template: "%s | Customer Portal | MI International Travels And Tours",
  },
  description: "Private customer portal for MI International Travels And Tours.",
  robots: { index: false, follow: false, nocache: true },
};

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute role="customer">
      <div className="flex min-h-screen flex-col bg-[#f6faf8]">
        <Suspense
          fallback={
            <div className="h-16 border-b border-line bg-white lg:h-[4.5rem]" aria-hidden="true" />
          }
        >
          <CustomerNavbar />
        </Suspense>
        <main className="mx-auto w-full max-w-[90rem] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-line bg-white px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-2 text-[0.66rem] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>Customer portal · Frontend demonstration</p>
            <p className="max-w-3xl sm:text-right">{DEMO_DISCLAIMER}</p>
          </div>
        </footer>
      </div>
    </ProtectedRoute>
  );
}
