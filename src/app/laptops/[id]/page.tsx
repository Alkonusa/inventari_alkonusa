import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deleteLaptopAction } from "@/actions/laptop";
import { handoverAction } from "@/actions/handover";
import { specGabungan } from "@/lib/format";
import { statusLabel } from "@/lib/status";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Pencil } from "lucide-react";
import { piColumnCount, piValue } from "@/lib/pi";
import { HandoverForm } from "@/components/handover/handover-form";
import { DeleteButton } from "@/components/laptops/delete-button";

export const dynamic = "force-dynamic";

function SpecRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-zinc-100 last:border-0">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="text-sm font-medium text-right text-zinc-900">{value || "-"}</span>
    </div>
  );
}

export default async function LaptopDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const laptopId = parseInt(id, 10);
  if (Number.isNaN(laptopId)) notFound();

  const laptop = await prisma.laptop.findUnique({
    where: { id: laptopId },
    include: { handovers: { orderBy: [{ legSequence: "asc" }, { createdAt: "asc" }] } },
  });
  if (!laptop) notFound();

  const historyDesc = [...laptop.handovers].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  const deleteAction = deleteLaptopAction.bind(null, laptop.id);
  const handover = handoverAction.bind(null, laptop.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wider">
            {[laptop.kodeSby, laptop.kodeJkt].filter(Boolean).join(" · ")}
          </p>
          <h1 className="text-2xl font-semibold text-zinc-900 mt-0.5">{laptop.item}</h1>
          <p className="text-xs text-zinc-400 mt-1 break-all">{specGabungan(laptop)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={laptop.status} />
          <Link href={`/laptops/${laptop.id}/edit`}>
            <Button variant="outline" size="sm">
              <Pencil className="size-3.5" /> Edit
            </Button>
          </Link>
          <DeleteButton action={deleteAction} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Spesifikasi</CardTitle>
              <CardDescription>Detail teknis laptop ini.</CardDescription>
            </CardHeader>
            <CardContent>
              <SpecRow label="Processor" value={laptop.processor} />
              <SpecRow label="Memori (RAM)" value={laptop.ram} />
              <SpecRow label="SSD" value={laptop.ssd} />
              <SpecRow label="Harddisk" value={laptop.hdd} />
              <SpecRow label="VGA" value={laptop.vga} />
              <SpecRow label="LCD" value={laptop.lcd} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>History Pemegang Inventaris (PI)</CardTitle>
              <CardDescription>Riwayat pemegang dari PI 1 hingga PI {piColumnCount(laptop)}.</CardDescription>
            </CardHeader>
            <CardContent>
              {Array.from({ length: piColumnCount(laptop) }, (_, i) => i + 1).map((n) => (
                <SpecRow key={n} label={`PI ${n}`} value={piValue(laptop, n)} />
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pemegang Saat Ini</CardTitle>
              <CardDescription>Informasi pemegang terbaru.</CardDescription>
            </CardHeader>
            <CardContent>
              <SpecRow label="Nama" value={laptop.currentHolder} />
              <SpecRow label="Jabatan" value={laptop.jabatan} />
              <SpecRow label="Proyek / Lokasi" value={laptop.proyek} />
              <SpecRow label="Status" value={statusLabel(laptop.status)} />
              <SpecRow label="Catatan" value={laptop.notes} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat Pemegang</CardTitle>
              <CardDescription>Timeline serah terima inventory.</CardDescription>
            </CardHeader>
            <CardContent>
              {historyDesc.length === 0 ? (
                <p className="text-sm text-zinc-500">Belum ada riwayat serah terima.</p>
              ) : (
                <ol className="relative border-l border-zinc-200 ml-3 space-y-6">
                  {historyDesc.map((h) => (
                    <li key={h.id} className="pl-6 relative">
                      <span className="absolute -left-[8px] top-1 size-3 rounded-full bg-zinc-400 border-2 border-white" />
                      <div className="flex items-start gap-2">
                        <div className="flex-shrink-0">
                          <p className="text-sm font-semibold text-zinc-900">
                            {h.holder ?? "-"}
                            {h.legSequence != null && (
                              <span className="text-xs text-zinc-400 font-normal ml-1"> · PI {h.legSequence}</span>
                            )}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {[h.jabatan, h.proyek, h.status ? statusLabel(h.status) : null]
                              .filter(Boolean)
                              .join(" · ") || "-"}
                          </p>
                        </div>
                        <div className="flex-1 border-t border-zinc-100 pt-0.5" />
                      </div>
                      {h.notes && <p className="text-xs text-zinc-500 mt-1 pl-0">{h.notes}</p>}
                      <p className="text-[11px] text-zinc-400 mt-1 pl-0">
                        {h.createdAt.toLocaleString("id-ID")}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Serah Terima / Update Pemegang</CardTitle>
              <CardDescription>
                Pemegang saat ini ({laptop.currentHolder ?? "-"}) akan otomatis tersimpan ke riwayat.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HandoverForm action={handover} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
