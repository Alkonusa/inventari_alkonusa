// Impor CLI dari file Excel di prisma/data/*.xlsx (atau EXCEL_PATH).
// Logika parse/validasi/rencana/perubahan ada di src/lib/excel-import.ts
// yang sama dengan fitur upload di aplikasi — perilakunya tidak boleh beda.
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import { parseExcelBuffer, buildImportPlan, applyImportPlan } from "../src/lib/excel-import";

const prisma = new PrismaClient();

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
  const parsed = parseExcelBuffer(fs.readFileSync(file));

  if (parsed.errors.length > 0) {
    for (const e of parsed.errors) console.error(`Baris ${e.row}: ${e.message}`);
    throw new Error(`Impor dibatalkan: ${parsed.errors.length} baris bermasalah. Perbaiki file lalu coba lagi.`);
  }

  const existing = await prisma.laptop.findMany({
    select: {
      id: true, sequenceNo: true, kodeSby: true, kodeJkt: true, item: true,
      processor: true, ram: true, ssd: true, hdd: true, vga: true, lcd: true,
      pi1: true, pi2: true, pi3: true, pi4: true, pi5: true,
      status: true, currentHolder: true, jabatan: true, proyek: true, notes: true,
    },
  });
  const plan = buildImportPlan(parsed.rows, existing, "sync");

  const result = await prisma.$transaction((tx) => applyImportPlan(tx, plan), { timeout: 120_000 });

  const total = await prisma.laptop.count();
  const piCounts = await Promise.all(
    ([1, 2, 3, 4, 5] as const).map(async (n) => {
      const f = (`pi${n}` as const);
      return await prisma.laptop.count({ where: { [f]: { not: null } } });
    })
  );
  console.log(
    `Impor selesai: ${parsed.rows.length} baris diproses (${result.created} baru, ${result.updated} diperbarui, ${result.unchanged} tidak berubah). Total laptop di DB: ${total}. ` +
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
