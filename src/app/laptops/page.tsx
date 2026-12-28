import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Search, PlusCircle, FileSpreadsheet, ChevronLeft, ChevronRight } from "lucide-react";
import { InventoryTable, type InventoryRow } from "@/components/laptops/inventory-table";
import { prisma } from "@/lib/db";
import { STATUSES, STATUS_LABELS } from "@/lib/status";
import { PI_FIELDS, piColumnCount } from "@/lib/pi";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

type SearchParams = Promise<{ q?: string; status?: string; proyek?: string; page?: string }>;

function buildHref(params: { q?: string; status?: string; proyek?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.status) sp.set("status", params.status);
  if (params.proyek) sp.set("proyek", params.proyek);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/laptops?${qs}` : "/laptops";
}

export default async function LaptopsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status ?? "";
  const proyek = sp.proyek ?? "";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const where = {
    ...(q
      ? {
          OR: [
            { kodeSby: { contains: q } },
            { kodeJkt: { contains: q } },
            { item: { contains: q } },
            { currentHolder: { contains: q } },
            { proyek: { contains: q } },
            ...PI_FIELDS.map((f) => ({ [f]: { contains: q } })),
          ],
        }
      : {}),
    ...(status ? { status } : {}),
    ...(proyek ? { proyek } : {}),
  };

  const [total, laptops, projectRows, allPi] = await Promise.all([
    prisma.laptop.count({ where }),
    prisma.laptop.findMany({
      where,
      orderBy: [{ sequenceNo: "asc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.laptop.findMany({ distinct: ["proyek"], select: { proyek: true }, orderBy: { proyek: "asc" } }),
    prisma.laptop.findMany({
      where,
      select: Object.fromEntries(PI_FIELDS.map((f) => [f, true])) as Record<
        (typeof PI_FIELDS)[number],
        true
      >,
    }),
  ]);

  const projects = projectRows.map((p) => p.proyek).filter((p): p is string => !!p);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const piCols = allPi.reduce((max, l) => Math.max(max, piColumnCount(l)), 5);

  const rows: InventoryRow[] = laptops.map((l) => ({
    id: l.id,
    sequenceNo: l.sequenceNo,
    kodeSby: l.kodeSby,
    kodeJkt: l.kodeJkt,
    item: l.item,
    processor: l.processor,
    ram: l.ram,
    ssd: l.ssd,
    hdd: l.hdd,
    vga: l.vga,
    lcd: l.lcd,
    pi1: l.pi1,
    pi2: l.pi2,
    pi3: l.pi3,
    pi4: l.pi4,
    pi5: l.pi5,
    pi6: l.pi6,
    pi7: l.pi7,
    pi8: l.pi8,
    pi9: l.pi9,
    pi10: l.pi10,
    status: l.status,
    currentHolder: l.currentHolder,
    jabatan: l.jabatan,
    proyek: l.proyek,
    notes: l.notes,
  }));

  const selectClass =
    "flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Master Data Laptop</h1>
          <p className="text-sm text-zinc-500 mt-1">
            {total} laptop ditemukan — tabel mengikuti sheet MASTER LAPTOP di Excel, semua kolom bisa diedit.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/api/export">
            <Button variant="outline" size="sm">
              <FileSpreadsheet className="size-4" />
              Export Excel
            </Button>
          </a>
          <Link href="/laptops/new">
            <Button>
              <PlusCircle className="size-4" />
              Tambah Laptop
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <form method="get" className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Label htmlFor="q">Pencarian</Label>
              <div className="relative mt-1.5">
                <Search className="absolute left-2.5 top-2.5 size-4 text-zinc-400" />
                <Input
                  id="q"
                  name="q"
                  defaultValue={q}
                  placeholder="Kode SBY/JKT, merek, pemegang (termasuk PI 1–10), proyek..."
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <select id="status" name="status" defaultValue={status} className={`${selectClass} mt-1.5`}>
                <option value="">Semua Status</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="proyek">Proyek</Label>
              <select id="proyek" name="proyek" defaultValue={proyek} className={`${selectClass} mt-1.5`}>
                <option value="">Semua Proyek</option>
                {projects.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2 sm:col-span-4">
              <Button type="submit">Terapkan Filter</Button>
              <Link href="/laptops">
                <Button type="button" variant="outline">
                  Reset
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <InventoryTable rows={rows} piCols={piCols} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4">
          <p className="text-sm text-zinc-500">
            Halaman {page} dari {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={buildHref({ q, status, proyek, page: page - 1 })}>
                <Button variant="outline" size="sm">
                  <ChevronLeft className="size-4" /> Sebelumnya
                </Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" disabled>
                <ChevronLeft className="size-4" /> Sebelumnya
              </Button>
            )}
            {page < totalPages ? (
              <Link href={buildHref({ q, status, proyek, page: page + 1 })}>
                <Button variant="outline" size="sm">
                  Berikutnya <ChevronRight className="size-4" />
                </Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Berikutnya <ChevronRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
