import * as React from "react";
import { cn } from "@/lib/utils";
import { STATUS_BADGE_CLASS, isStatus, statusLabel } from "@/lib/status";

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const cls = status && isStatus(status) ? STATUS_BADGE_CLASS[status] : "bg-zinc-100 text-zinc-700 border-zinc-200";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shadow-sm",
        cls
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shadow-sm",
        className
      )}
      {...props}
    />
  );
}
