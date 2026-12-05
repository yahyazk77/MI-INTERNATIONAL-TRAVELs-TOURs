"use client";

import { Compass } from "lucide-react";
import { PackageForm } from "@/components/admin/package-form";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, LoadingState } from "@/components/ui/feedback";
import { useData } from "@/lib/providers/data-provider";

export function EditPackageView({ id }: { id: string }) {
  const { packages, ready } = useData();
  const umrahPackage = packages.find((item) => item.id === id);

  if (!ready) return <LoadingState label="Loading package details…" />;

  if (!umrahPackage) {
    return (
      <EmptyState
        title="Package not found"
        description="This demonstration package may have been deleted. Return to the package list to continue."
        icon={Compass}
        action={<ButtonLink href="/admin/packages">Back to packages</ButtonLink>}
      />
    );
  }

  return <PackageForm key={umrahPackage.id} initialPackage={umrahPackage} />;
}
