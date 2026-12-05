import type { BookingStatus } from "@/lib/types";
import { cn, statusTone } from "@/lib/utils";

const dotTone: Record<BookingStatus, string> = {
  Pending: "bg-amber-500",
  Approved: "bg-emerald-600",
  Rejected: "bg-rose-500",
  Completed: "bg-sky-600",
};

export function BookingStatusBadge({
  status,
  className,
}: {
  status: BookingStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.66rem] font-bold ring-1 ring-inset",
        statusTone(status),
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dotTone[status])} aria-hidden="true" />
      {status}
    </span>
  );
}
