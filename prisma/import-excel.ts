import { PrismaClient } from "@prisma/client";
import * as XLSXModule from "xlsx";

// xlsx adalah CJS; namespace ESM hasil bundle tidak selalu punya readFile langsung.
const XLSX: typeof XLSXModule =
  (XLSXModule as unknown as { default?: typeof XLSXModule }).default ?? XLSXModule;
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Impor file Excel "Inventaris Laptop ATI ..." sheet MASTER LAPTOP.
// Baris data mulai baris ke-9. Semua 344 baris diimpor (termasuk baris yang
// hanya punya Kode JKT), nomor urut mengikuti kolom A.
//
// Pemetaan kolom:
//   A No | B Kode SBY | C Kode JKT | D Item | E Processor | F Memori (RAM)
//   G SSD | H Harddisk | I VGA | J LCD | K gabungan (diabaikan)
//   M..Q PI 1..5 (disimpan persis apa adanya di pi1..pi5, termasuk kosong
//   dan teks status) | R pemegang/status terakhir | S jabatan
//   T proyek/status | U catatan
//
// Status ditentukan dari teks R dan T (prioritas atas ke bawah):
//   HILANG -> HILANG_DI_PROYEK, RUSAK/MATOT/RONGSOK -> RUSAK,
//   Proses Penarikan -> PROSES_PENARIKAN, Dibawah Yang Bersangkutan -> DIBAWA_YBS,
//   STOCK -> STOCK, selain itu AKTIF.
// Teks status asli disimpan di notes agar informasi tidak hilang.
// ---------------------------------------------------------------------------

const STATUS_KEYWORDS: { test: (u: string) => boolean; status: string }[] = [
  { test: (u) => u.includes("HILANG"), status: "HILANG_DI_PROYEK" },
  { test: (u) => u.includes("RUSAK") || u.includes("MATOT") || u.includes("RONGSOK"), status: "RUSAK" },
  { test: (u) => u.includes("PROSES PENARIKAN"), status: "PROSES_PENARIKAN" },
  { test: (u) => u.includes("DIBAWAH YANG BERSANGKUTAN") || u.includes("DIBAWA YBS"), status: "DIBAWA_YBS" },
  { test: (u) => u.includes("STOCK"), status: "STOCK" },
];

function classify(text: string): string | null {
  const u = text.toUpperCase();
  for (const k of STATUS_KEYWORDS) if (k.test(u)) return k.status;
  return null;
}

function clean(v: unknown): string {
  return v == null ? "" : String(v).trim();
}

function findExcelFile(): string {
  if (process.env.EXCEL_PATH && fs.existsSync(process.env.EXCEL_PATH)) return process.env.EXCEL_PATH;
  const dirs = [path.join(process.cwd(), "prisma", "data"), process.cwd()];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    const found = fs
      .readdirSync(dir)
      .filter((f) => f.toLowerCase().endsWith(".xlsx"))
      .sort();
    if (found[0]) return path.join(dir, found[0]);
  }
  throw new Error(
    "File .xlsx tidak ditemukan. Taruh file Excel di prisma/data/ atau set EXCEL_PATH."
  );
}

async function main() {
  const file = findExcelFile();
  console.log(`Membaca: ${file}`);
  const wb = XLSX.readFile(file);
  const sheetName = wb.SheetNames.includes("MASTER LAPTOP") ? "MASTER LAPTOP" : wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[sheetName], {
    header: 1,
    defval: "",
    raw: true,
  });

  let imported = 0;

  // Baris ke-9 di Excel = indeks 8 pada array.
  for (let i = 8; i < rows.length; i++) {
    const r = rows[i].map(clean);
    const noRaw = r[0] ?? "";
    if (!/^\d+$/.test(noRaw)) continue;
    const sequenceNo = parseInt(noRaw, 10);
    const kodeSby = r[1] || null;
    const kodeJkt = r[2] || null;
    if (!kodeSby && !kodeJkt) continue;

    const lastHolderText = r[17] ?? ""; // R
    const projectText = r[19] ?? ""; // T
    const jabatan = r[18] || undefined; // S

    const statusFromR = classify(lastHolderText);
    const statusFromT = classify(projectText);
    const status = statusFromR ?? statusFromT ?? "AKTIF";

    const holderIsStatusText = statusFromR !== null;
    const projectIsStatusText = statusFromT !== null;

    const currentHolder = !holderIsStatusText && lastHolderText ? lastHolderText : undefined;
    const proyek = !projectIsStatusText && projectText ? projectText : undefined;

    const noteParts = [
      holderIsStatusText ? lastHolderText : "",
      projectIsStatusText ? projectText : "",
      r[20] ?? "", // U
    ].filter(Boolean);
    const notes = noteParts.length ? noteParts.join(" / ") : undefined;

    // PI 1..5 persis seperti Excel (kolom M..Q).
    const pi = (n: number) => r[11 + n] || null;

    const data = {
      sequenceNo,
      kodeSby,
      kodeJkt,
      item: r[3] || "Laptop",
      processor: r[4] || undefined,
      ram: r[5] || undefined,
      ssd: r[6] || undefined,
      hdd: r[7] || undefined,
      vga: r[8] || undefined,
      lcd: r[9] || undefined,
      pi1: pi(1),
      pi2: pi(2),
      pi3: pi(3),
      pi4: pi(4),
      pi5: pi(5),
      status,
      currentHolder,
      jabatan,
      proyek,
      notes,
    };

    // Cari laptop lama berdasarkan nomor urut, lalu kode, agar impor ulang
    // tidak membuat duplikat dan baris lama (sequenceNo masih null) ikut terisi.
    const existing =
      (await prisma.laptop.findFirst({ where: { sequenceNo }, select: { id: true } })) ??
      (kodeSby
        ? await prisma.laptop.findFirst({ where: { kodeSby }, select: { id: true } })
        : null) ??
      (kodeJkt
        ? await prisma.laptop.findFirst({ where: { kodeJkt }, select: { id: true } })
        : null);

    const laptop = existing
      ? await prisma.laptop.update({ where: { id: existing.id }, data })
      : await prisma.laptop.create({ data });

    // Riwayat timeline dari PI: bangun ulang entri legSequence dari Excel,
    // kecuali entri yang sama persis dengan pemegang saat ini.
    await prisma.$transaction(async (tx) => {
      await tx.handoverHistory.deleteMany({
        where: { laptopId: laptop.id, legSequence: { not: null } },
      });
      const legs = [1, 2, 3, 4, 5]
        .map((n) => ({ holder: pi(n) ?? "", legSequence: n }))
        .filter((l) => l.holder !== "" && l.holder !== currentHolder);
      if (legs.length) {
        await tx.handoverHistory.createMany({
          data: legs.map((l) => ({ laptopId: laptop.id, holder: l.holder, legSequence: l.legSequence })),
        });
      }
    });

    imported++;
  }

  const total = await prisma.laptop.count();
  const piCounts = await Promise.all(
    ([1, 2, 3, 4, 5] as const).map(async (n) => {
      const f = (`pi${n}` as const);
      return await prisma.laptop.count({ where: { [f]: { not: null } } });
    })
  );
  console.log(
    `Impor selesai: ${imported} baris diproses. Total laptop di DB: ${total}. ` +
      `PI terisi: PI1=${piCounts[0]} PI2=${piCounts[1]} PI3=${piCounts[2]} PI4=${piCounts[3]} PI5=${piCounts[4]}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
