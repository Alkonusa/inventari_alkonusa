import * as XLSX from "xlsx";
import { prisma } from "@/lib/db";
import { PI_FIELDS, piColumnCount } from "@/lib/pi";
import { statusLabel } from "@/lib/status";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

// Export lengkap replika sheet "MASTER LAPTOP":
// No | Kode SBY | Kode JKT | Item | Processor | Memori | SSD | Harddisk |
// VGA | LCD | PI 1..PI n | Pemegang | Jabatan | Proyek | Catatan | Status
// Jumlah kolom PI mengikuti isi data (minimal 5, maksimal 10).
export async function GET() {
  const actor = await getCurrentUser();
  if (!actor) return new Response("Unauthorized", { status: 401 });
  const laptops = await prisma.laptop.findMany({ orderBy: [{ sequenceNo: "asc" }, { id: "asc" }] });
  await logActivity({
    actor,
    action: "LAPTOP_EXPORTED",
    entityType: "Laptop",
    summary: `Export Excel: ${laptops.length} laptop`,
    metadata: { count: laptops.length },
  }).catch(() => {});
  const piCols = laptops.reduce((max, l) => Math.max(max, piColumnCount(l)), 5);
  const piFields = PI_FIELDS.slice(0, piCols);

  const header2 = [
    "No",
    "MASTER KODE SBY",
    "MASTER KODE JKT",
    "Item",
    "Processor",
    "Memori",
    "SSD",
    "Harddisk",
    "VGA",
    "LCD",
    ...piFields.map((_, i) => `PI ${i + 1}`),
    "Pemegang Saat Ini",
    "Jabatan",
    "Proyek",
    "Catatan / Kondisi",
    "Status",
  ];

  const aoa: (string | number)[][] = [
    header2,
    ...laptops.map((l, i) => [
      l.sequenceNo ?? i + 1,
      l.kodeSby ?? "",
      l.kodeJkt ?? "",
      l.item,
      l.processor ?? "",
      l.ram ?? "",
      l.ssd ?? "",
      l.hdd ?? "",
      l.vga ?? "",
      l.lcd ?? "",
      ...piFields.map((f) => l[f] ?? ""),
      l.currentHolder ?? "",
      l.jabatan ?? "",
      l.proyek ?? "",
      l.notes ?? "",
      statusLabel(l.status),
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [
    { wch: 5 },
    { wch: 24 },
    { wch: 22 },
    { wch: 30 },
    { wch: 24 },
    { wch: 16 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 8 },
    ...piFields.map(() => ({ wch: 28 })),
    { wch: 28 },
    { wch: 12 },
    { wch: 24 },
    { wch: 30 },
    { wch: 18 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "MASTER LAPTOP");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="inventaris-laptop-ati.xlsx"',
    },
  });
}
