import type { Metadata } from "next";
import { PackageForm } from "@/components/admin/package-form";

export const metadata: Metadata = {
  title: "New Package",
  robots: { index: false, follow: false },
};

export default function NewPackagePage() {
  return <PackageForm />;
}
