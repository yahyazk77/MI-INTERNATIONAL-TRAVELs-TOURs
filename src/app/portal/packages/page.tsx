"use client";

import { useMemo, useState } from "react";
import { Compass, RotateCcw, ShieldCheck } from "lucide-react";
import { PackageCard } from "@/components/packages/package-card";
import { PackageFilters } from "@/components/packages/package-filters";
import { LoadingState, EmptyState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/lib/providers/data-provider";
import { filterPackages } from "@/lib/services/package-service";
import type { PackageCategory } from "@/lib/types";

export default function PortalPackagesPage() {
  const { packages, ready } = useData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PackageCategory | "All">("All");

  const filtered = useMemo(
    () => filterPackages(packages, { query, category }),
    [packages, query, category],
  );

  if (!ready) return <LoadingState label="Loading the demo package catalogue…" />;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="emerald">Private catalogue · Demo</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-brand-deep sm:text-4xl">
            Book Your Umrah
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            Explore sample journeys built around different budgets, durations, and travel
            styles. Every detail here is demonstration data.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[0.68rem] leading-5 text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand" />
          Prices, hotels, and dates are not confirmed offers.
        </div>
      </section>

      <PackageFilters
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        resultCount={filtered.length}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No journeys match your filters"
          description="Try a different category or clear your search to see the full demonstration catalogue."
          icon={Compass}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item, index) => (
            <PackageCard key={item.id} umrahPackage={item} priority={index < 3} />
          ))}
        </div>
      )}

      <p className="rounded-2xl border border-line bg-white px-4 py-3 text-[0.68rem] leading-6 text-muted">
        Demonstration catalogue: package names, pricing in PKR, departure dates, hotel
        details, and availability are sample data. No real inventory is displayed.
      </p>
    </div>
  );
}
