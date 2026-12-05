import type { Metadata } from "next";
import { DEMO_PACKAGES } from "@/lib/data/packages";
import { EditPackageView } from "./edit-package-view";

export const metadata: Metadata = {
  title: "Edit package",
  description: "Edit a demonstration Umrah package.",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export function generateStaticParams() {
  return DEMO_PACKAGES.map((item) => ({ id: item.id }));
}

export default async function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditPackageView id={id} />;
}
