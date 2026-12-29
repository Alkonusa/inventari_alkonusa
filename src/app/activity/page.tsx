import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

const ACTION_LABELS: Record<string, string> = {
  LOGIN_SUCCESS: "Login berhasil",
  LOGIN_FAILED: "Login gagal",
  LOGOUT: "Logout",
  ACCOUNT_CREATED: "Tambah akun",
  ACCOUNT_DELETED: "Hapus akun",
  LAPTOP_CREATED: "Tambah laptop",
  LAPTOP_UPDATED: "Ubah laptop",
  LAPTOP_UPDATED_INLINE: "Ubah laptop (inline)",
  LAPTOP_DELETED: "Hapus laptop",
  LAPTOP_HANDOVER: "Serah terima",
  LAPTOP_EXPORTED: "Export Excel",
  LAPTOP_IMPORTED: "Impor Excel",
};

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string; page?: string }>;
}) {
  await requireUser();
  const { q, action, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const where = {
    ...(action ? { action } : {}),
    ...(q
      ? {
          OR: [
            { summary: { contains: q } },
            { actorUsername: { contains: q } },
            { entityId: { contains: q } },
          ],
        }
      : {}),
  };

  const [total, logs, actors] = await Promise.all([
    prisma.activityLog.count({ where }),
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.activityLog.findMany({ distinct: ["action"], select: { action: true }, orderBy: { action: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (action) params.set("action", action);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/activity?${s}` : "/activity";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">Log Aktivitas</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Catatan login, perubahan data, akun, dan export. {total} kejadian ditemukan.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="min-w-56 flex-1">
          <Label htmlFor="q">Cari</Label>
          <Input id="q" name="q" defaultValue={q ?? ""} placeholder="Username, ringkasan, atau ID objek…" className="mt-1" />
        </div>
        <div>
          <Label htmlFor="action">Aksi</Label>
          <select
            id="action"
            name="action"
            defaultValue={action ?? ""}
            className="mt-1 h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm"
          >
            <option value="">Semua aksi</option>
            {actors.map((a) => (
              <option key={a.action} value={a.action}>
                {ACTION_LABELS[a.action] ?? a.action}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit">Terapkan Filter</Button>
        <Link href="/activity" className="text-sm text-zinc-600 hover:text-zinc-900 underline underline-offset-2">
          Reset
        </Link>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Waktu</TableHead>
            <TableHead>User</TableHead>
            <TableHead>Aksi</TableHead>
            <TableHead>Ringkasan</TableHead>
            <TableHead>IP</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-zinc-500 py-8">
                Belum ada aktivitas yang cocok.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap text-zinc-600">{fmtDate(log.createdAt)}</TableCell>
                <TableCell className="font-medium whitespace-nowrap">{log.actorUsername}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
                    {ACTION_LABELS[log.action] ?? log.action}
                  </span>
                </TableCell>
                <TableCell>{log.summary}</TableCell>
                <TableCell className="whitespace-nowrap text-zinc-500">{log.ipAddress ?? "—"}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-zinc-500">Halaman {page} dari {totalPages}</p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={buildHref(page - 1)}>
                <Button type="button" variant="outline">Sebelumnya</Button>
              </Link>
            )}
            {page < totalPages && (
              <Link href={buildHref(page + 1)}>
                <Button type="button" variant="outline">Berikutnya</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
