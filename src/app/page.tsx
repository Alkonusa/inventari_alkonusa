import Link from "next/link";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { STATUSES, STATUS_LABELS } from "@/lib/status";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { PlusCircle, BarChart3, Laptop, FileSpreadsheet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [byStatus, byProject, total] = await Promise.all([
    prisma.laptop.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.laptop.groupBy({ by: ["proyek"], _count: { _all: true }, orderBy: { _count: { proyek: "desc" } } }),
    prisma.laptop.count(),
  ]);

  const countOf = (s: string) => byStatus.find((x) => x.status === s)?._count._all ?? 0;

  const cards = [
    {
      label: "Total Laptop",
      value: total,
      icon: Laptop,
      color: "text-zinc-900 bg-zinc-100",
      href: "/laptops",
    },
    ...STATUSES.map((s) => ({
      label: STATUS_LABELS[s],
      value: countOf(s),
      status: s as string,
      href: `/laptops?status=${s}`,
    })),
  ];

  const projects = byProject
    .map((p) => ({ proyek: p.proyek ?? "(Tanpa Proyek)", jumlah: p._count._all }))
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Ringkasan inventaris laptop PT. Alkonusa Teknik Interkon (ATI)
          </p>
        </div>
        <Link href="/laptops/new">
          <Button size="sm">
            <PlusCircle className="size-4" />
            Tambah Laptop
          </Button>
        </Link>
        <a href="/api/export">
          <Button variant="outline" size="sm">
            <FileSpreadsheet className="size-4" />
            Export Excel
          </Button>
        </a>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {cards.map((c: any) => (
          <Card key={c.label} className="group">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-zinc-500">{c.label}</p>
                  <p className="text-2xl font-semibold mt-1">{c.value}</p>
                </div>
                <div className={`p-2 rounded-lg ${c.color ?? "text-zinc-500 bg-zinc-100"} opacity-50 group-hover:opacity-100 transition-opacity`}>
                  {c.icon ? <c.icon className="size-4" /> : <BarChart3 className="size-4" />}
                </div>
              </div>
              {c.status && (
                <div className="mt-3">
                  <StatusBadge status={c.status} />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {projects.length > 0 && (
        <Card>
          <CardHeader className="flex items-center justify-between gap-2">
            <CardTitle>Distribusi per Proyek</CardTitle>
            <Link href="/laptops" className="text-xs text-zinc-500 hover:text-zinc-900 underline underline-offset-4">
              Lihat semua
            </Link>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proyek</TableHead>
                  <TableHead className="w-24 text-right">Jumlah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((p) => (
                  <TableRow key={p.proyek}>
                    <TableCell>
                      <Link
                        href={`/laptops?proyek=${encodeURIComponent(p.proyek === "(Tanpa Proyek)" ? "" : p.proyek)}`}
                        className="font-medium hover:underline"
                      >
                        {p.proyek}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">{p.jumlah}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
