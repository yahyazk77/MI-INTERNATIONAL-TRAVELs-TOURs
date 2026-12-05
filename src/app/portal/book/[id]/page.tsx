import type { Metadata } from "next";
import { DEMO_PACKAGES } from "@/lib/data/packages";
import { BookPackageView } from "./book-package-view";

export const metadata: Metadata = {
  title: "Complete your booking",
  description: "Submit a demonstration Umrah booking request.",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export function generateStaticParams() {
  return DEMO_PACKAGES.map((item) => ({ id: item.id }));
}

export default async function BookPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BookPackageView id={id} />;
}
