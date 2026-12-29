import Link from "next/link";
import { prisma } from "@/lib/db";
import { STATUSES, STATUS_LABELS, type Status } from "@/lib/status";
import { PlusCircle, FileSpreadsheet, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

/* Warna status dari token global (selalu disertai label teks, bukan warna saja). */
const STATUS_COLOR_VAR: Record<Status, string> = {
  AKTIF: "var(--color-success)",
  STOCK: "var(--color-info)",
  RUSAK: "var(--color-destructive)",
  PROSES_PENARIKAN: "var(--color-warning)",
  HILANG_DI_PROYEK: "var(--color-gray-900)",
  DIBAWA_YBS: "var(--color-violet)",
};

export default async function DashboardPage() {
  const [byStatus, byProject, total] = await Promise.all([
    prisma.laptop.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.laptop.groupBy({ by: ["proyek"], _count: { _all: true }, orderBy: { _count: { proyek: "desc" } } }),
    prisma.laptop.count(),
  ]);

  const countOf = (s: string) => byStatus.find((x) => x.status === s)?._count._all ?? 0;

  const cards: { label: string; value: number; href: string; colorVar?: string }[] = [
    { label: "Total Laptop", value: total, href: "/laptops", colorVar: "var(--color-accent)" },
    ...STATUSES.map((s) => ({
      label: STATUS_LABELS[s],
      value: countOf(s),
      href: `/laptops?status=${s}`,
      colorVar: STATUS_COLOR_VAR[s],
    })),
  ];

  const projects = byProject
    .map((p) => ({ proyek: p.proyek ?? "(Tanpa Proyek)", jumlah: p._count._all }))
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 6);
  const maxProject = Math.max(1, ...projects.map((p) => p.jumlah));

  const btnBase =
    "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] px-4 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-ring))] focus-visible:ring-offset-2 active:scale-95";
  const btnAccent =
    "border border-transparent bg-[rgb(var(--color-accent))] text-white shadow-[0_8px_16px_rgb(47_75_216/0.35)] hover:shadow-[0_4px_10px_rgb(47_75_216/0.35)] active:shadow-[var(--shadow-neumo-inset)]";
  const btnOutline =
    "border border-[rgb(var(--color-border))] bg-[rgb(var(--color-background))] text-[rgb(var(--color-foreground-main))] shadow-[var(--shadow-neumo-light)] hover:shadow-[var(--shadow-neumo-inset)] active:shadow-[var(--shadow-neumo-inset)]";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[rgb(var(--color-foreground-main))]">Dashboard</h1>
          <p className="mt-1 text-sm text-[rgb(var(--color-foreground-secondary))]">
            Ringkasan inventaris laptop PT. Alkonusa Teknik Interkon (ATI)
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href="/api/export" className={`${btnBase} ${btnOutline}`}>
            <FileSpreadsheet className="size-4" />
            Export Excel
          </a>
          <Link href="/laptops/new" className={`${btnBase} ${btnAccent}`}>
            <PlusCircle className="size-4" />
            Tambah Laptop
          </Link>
        </div>
      </div>

      {/* Kartu statistik — klik membuka Master Laptop terfilter */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-7">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="group rounded-[20px] border border-transparent bg-[rgb(var(--color-background))] p-4 shadow-[var(--shadow-neumo-light)] transition-all duration-200 hover:shadow-[var(--shadow-neumo-inset)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-ring))] focus-visible:ring-offset-2"
            aria-label={`${c.label}: ${c.value} laptop. Buka Master Laptop terfilter.`}
          >
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: c.colorVar }}
              />
              <span className="truncate text-xs font-semibold text-[rgb(var(--color-foreground-secondary))]">{c.label}</span>
            </span>
            <span className="mt-2 block text-3xl font-extrabold tabular-nums leading-none text-[rgb(var(--color-foreground-main))]">
              {c.value}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-[rgb(var(--color-foreground-secondary))] transition-colors group-hover:text-[rgb(var(--color-accent))]">
              Lihat daftar
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      {/* Distribusi per Proyek */}
      <section className="rounded-[20px] border border-transparent bg-[rgb(var(--color-background))] shadow-[var(--shadow-neumo-light)]">
        <div className="flex items-center justify-between gap-2 px-5 pt-5">
          <h2 className="text-base font-bold text-[rgb(var(--color-foreground-main))]">Distribusi per Proyek</h2>
          <Link
            href="/laptops"
            className="text-xs font-medium text-[rgb(var(--color-accent))] underline underline-offset-4 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-ring))] focus-visible:ring-offset-2 rounded"
          >
            Lihat semua
          </Link>
        </div>
        <div className="px-5 pb-5 pt-4">
          {projects.length === 0 ? (
            <p className="py-6 text-center text-sm text-[rgb(var(--color-foreground-secondary))]">Belum ada data proyek.</p>
          ) : (
            <ul className="space-y-3">
              {projects.map((p) => {
                const href = `/laptops?proyek=${encodeURIComponent(p.proyek === "(Tanpa Proyek)" ? "" : p.proyek)}`;
                return (
                  <li key={p.proyek} className="flex items-center gap-3">
                    <Link
                      href={href}
                      className="min-w-0 flex-1 truncate text-sm font-medium text-[rgb(var(--color-foreground-main))] hover:text-[rgb(var(--color-accent))] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-ring))] focus-visible:ring-offset-2 rounded"
                      title={p.proyek}
                    >
                      {p.proyek}
                    </Link>
                    <span
                      className="h-2.5 w-28 shrink-0 overflow-hidden rounded-full shadow-[var(--shadow-neumo-inset)] sm:w-48"
                      role="img"
                      aria-label={`${p.proyek}: ${p.jumlah} laptop`}
                    >
                      <span
                        className="block h-full rounded-full bg-[rgb(var(--color-accent))]"
                        style={{ width: `${Math.round((p.jumlah / maxProject) * 100)}%` }}
                      />
                    </span>
                    <span className="w-8 shrink-0 text-right text-sm font-extrabold tabular-nums text-[rgb(var(--color-foreground-main))]">
                      {p.jumlah}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
