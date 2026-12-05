import type { Metadata } from "next";
import { DEMO_PACKAGES } from "@/lib/data/packages";
import { PackageDetailView } from "./package-detail-view";

export const metadata: Metadata = {
  title: "Package details",
  description: "Review a demonstration Umrah package in the customer portal.",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export function generateStaticParams() {
  return DEMO_PACKAGES.map((item) => ({ id: item.id }));
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PackageDetailView id={id} />;
}
