import * as React from "react";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, isStatus, statusLabel } from "@/lib/status";

const STATUS_COLOR: Record<string, string> = {
  AKTIF: "var(--color-success)",
  STOCK: "var(--color-info)",
  RUSAK: "var(--color-destructive)",
  PROSES_PENARIKAN: "var(--color-warning)",
  HILANG_DI_PROYEK: "var(--color-gray-900)",
  DIBAWA_YBS: "var(--color-violet)",
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const color = status && isStatus(status) ? STATUS_COLOR[status] : "var(--color-muted-foreground)";
  const label = statusLabel(status);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[8px] border border-transparent px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-tighter shadow-[var(--shadow-neumo-light)]",
        "bg-[rgb(var(--color-background))] text-[rgb(var(--color-foreground-main))]"
      )}
      style={{ color }}
      title={label}
    >
      {label}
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
        "inline-flex items-center rounded-[8px] border border-transparent px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-tighter shadow-[var(--shadow-neumo-light)]",
        "bg-[rgb(var(--color-background))] text-[rgb(var(--color-foreground-main))]",
        className
      )}
      {...props}
    />
  );
}
