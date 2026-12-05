import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "emerald" | "neutral" | "amber" | "sky" | "rose" | "gold";

const tones: Record<Tone, string> = {
  emerald: "bg-emerald-50 text-emerald-800 ring-emerald-700/15",
  neutral: "bg-slate-50 text-slate-700 ring-slate-500/15",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  sky: "bg-sky-50 text-sky-800 ring-sky-600/20",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/20",
  gold: "bg-[#f7f0e0] text-[#7a5b1f] ring-[#c6a15b]/35",
};

export function Badge({
  children,
  tone = "emerald",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
