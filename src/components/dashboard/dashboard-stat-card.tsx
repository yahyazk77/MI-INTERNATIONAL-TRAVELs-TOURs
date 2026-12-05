import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "emerald" | "amber" | "sky" | "rose" | "slate";

const toneClasses: Record<Tone, { icon: string; bar: string }> = {
  emerald: { icon: "bg-brand-light text-brand", bar: "bg-brand" },
  amber: { icon: "bg-amber-50 text-amber-700", bar: "bg-amber-500" },
  sky: { icon: "bg-sky-50 text-sky-700", bar: "bg-sky-500" },
  rose: { icon: "bg-rose-50 text-rose-600", bar: "bg-rose-500" },
  slate: { icon: "bg-slate-100 text-slate-600", bar: "bg-slate-400" },
};

export function DashboardStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "emerald",
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
  href?: string;
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">
          {label}
        </span>
        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", toneClasses[tone].icon)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 font-display text-[2rem] font-semibold leading-none text-brand-deep sm:text-[2.15rem]">
        {value}
      </p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-[0.7rem] leading-5 text-muted">{hint}</p>
        {href ? (
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-brand opacity-0 transition-opacity group-hover:opacity-100" />
        ) : null}
      </div>
      <span className={cn("absolute inset-x-0 bottom-0 h-[2px] opacity-70", toneClasses[tone].bar)} />
    </>
  );

  const className =
    "group relative overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-[0_16px_36px_-32px_rgba(6,61,45,0.4)] sm:p-5";

  if (href) {
    return (
      <Link href={href} className={cn(className, "transition-shadow hover:shadow-[0_20px_44px_-30px_rgba(6,61,45,0.45)]")}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
