export const STATUSES = [
  "AKTIF",
  "STOCK",
  "RUSAK",
  "PROSES_PENARIKAN",
  "HILANG_DI_PROYEK",
  "DIBAWA_YBS",
] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  AKTIF: "Aktif",
  STOCK: "Stock",
  RUSAK: "Rusak",
  PROSES_PENARIKAN: "Proses Penarikan",
  HILANG_DI_PROYEK: "Hilang Di Proyek",
  DIBAWA_YBS: "Dibawa Yang Bersangkutan",
};

export const STATUS_BADGE_CLASS: Record<Status, string> = {
  AKTIF: "bg-emerald-100 text-emerald-800 border-emerald-200",
  STOCK: "bg-sky-100 text-sky-800 border-sky-200",
  RUSAK: "bg-red-100 text-red-800 border-red-200",
  PROSES_PENARIKAN: "bg-amber-100 text-amber-800 border-amber-200",
  HILANG_DI_PROYEK: "bg-zinc-800 text-zinc-50 border-zinc-700",
  DIBAWA_YBS: "bg-violet-100 text-violet-800 border-violet-200",
};

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export function statusLabel(value: string | null | undefined): string {
  if (value && isStatus(value)) return STATUS_LABELS[value];
  return value ?? "-";
}
