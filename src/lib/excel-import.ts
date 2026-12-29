import * as XLSXModule from "xlsx";
import type { PrismaClient } from "@prisma/client";

// xlsx adalah CJS; namespace ESM hasil bundle tidak selalu punya read langsung.
const XLSX: typeof XLSXModule =
  (XLSXModule as unknown as { default?: typeof XLSXModule }).default ?? XLSXModule;

// ---------------------------------------------------------------------------
// Impor file Excel "Inventaris Laptop ATI ..." sheet MASTER LAPTOP.
// Baris data mulai baris ke-9. Pemetaan kolom sama dengan CLI lama:
//   A No | B Kode SBY | C Kode JKT | D Item | E Processor | F Memori (RAM)
//   G SSD | H Harddisk | I VGA | J LCD | K gabungan (diabaikan)
//   M..Q PI 1..5 | R pemegang/status terakhir | S jabatan
//   T proyek/status | U catatan
// Modul ini murni parse + validasi + rencana perubahan; penulisan ke DB
// dilakukan applyImportPlan di dalam transaksi pemanggil.
// ---------------------------------------------------------------------------

export type ImportRowData = {
  sequenceNo: number;
  kodeSby: string | null;
  kodeJkt: string | null;
  item: string;
  processor: string | null;
  ram: string | null;
  ssd: string | null;
  hdd: string | null;
  vga: string | null;
  lcd: string | null;
  pi1: string | null;
  pi2: string | null;
  pi3: string | null;
  pi4: string | null;
  pi5: string | null;
  status: string;
  currentHolder: string | null;
  jabatan: string | null;
  proyek: string | null;
  notes: string | null;
};

export type ParsedRow = ImportRowData & { rowNumber: number };

export type RowError = { row: number; message: string };

export type ParseResult = {
  rows: ParsedRow[];
  errors: RowError[];
  sheetName: string;
};

export type ExistingLaptop = Omit<ImportRowData, "sequenceNo"> & { id: number; sequenceNo: number | null };

export type ImportMode = "sync" | "add-only";

export type PlanEntry = {
  rowNumber: number;
  action: "create" | "update" | "unchanged" | "skip";
  laptopId?: number;
  label: string;
  data: ImportRowData;
  changes: Record<string, { from: string | number | null; to: string | number | null }>;
};

export type ImportPlan = {
  entries: PlanEntry[];
  counts: { create: number; update: number; unchanged: number; skip: number };
};

const STATUS_KEYWORDS: { test: (u: string) => boolean; status: string }[] = [
  { test: (u) => u.includes("HILANG"), status: "HILANG_DI_PROYEK" },
  { test: (u) => u.includes("RUSAK") || u.includes("MATOT") || u.includes("RONGSOK"), status: "RUSAK" },
  { test: (u) => u.includes("PROSES PENARIKAN"), status: "PROSES_PENARIKAN" },
  { test: (u) => u.includes("DIBAWA YBS") || u.includes("DIBAWAH YANG BERSANGKUTAN"), status: "DIBAWA_YBS" },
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

const TEXT_LIMITS: [keyof ImportRowData, number][] = [
  ["item", 200],
  ["processor", 500], ["ram", 500], ["ssd", 500], ["hdd", 500], ["vga", 500], ["lcd", 500],
  ["pi1", 500], ["pi2", 500], ["pi3", 500], ["pi4", 500], ["pi5", 500],
  ["currentHolder", 500], ["jabatan", 500], ["proyek", 500], ["notes", 500],
  ["kodeSby", 100], ["kodeJkt", 100],
];

/** Parse buffer .xlsx. Melempar Error dengan pesan ramah untuk masalah struktural. */
export function parseExcelBuffer(buf: Buffer): ParseResult {
  let wb: XLSXModule.WorkBook;
  try {
    wb = XLSX.read(buf, { type: "buffer" });
  } catch {
    throw new Error("File tidak dapat dibaca. Pastikan file berformat .xlsx yang valid.");
  }
  if (!wb.SheetNames.length) throw new Error("File Excel tidak memiliki sheet apa pun.");
  const sheetName = wb.SheetNames.includes("MASTER LAPTOP") ? "MASTER LAPTOP" : wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`Sheet "${sheetName}" tidak ditemukan di file.`);
  if ((sheet["!ref"] ?? "").trim() === "") throw new Error("Sheet kosong, tidak ada data untuk diimpor.");

  const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true });
  const rows: ParsedRow[] = [];
  const errors: RowError[] = [];
  const seenSeq = new Map<number, number>();
  const seenSby = new Map<string, number>();
  const seenJkt = new Map<string, number>();

  // Baris ke-9 di Excel = indeks 8 pada array.
  for (let i = 8; i < grid.length; i++) {
    const rowNumber = i + 1;
    const r = (grid[i] ?? []).map(clean);
    const noRaw = r[0] ?? "";
    if (!/^\d+$/.test(noRaw)) continue; // baris kosong/penutup: lewati seperti CLI lama

    const sequenceNo = parseInt(noRaw, 10);
    const kodeSby = r[1] || null;
    const kodeJkt = r[2] || null;
    if (!kodeSby && !kodeJkt) {
      errors.push({ row: rowNumber, message: "Kode SBY dan Kode JKT keduanya kosong." });
      continue;
    }

    const lastHolderText = r[17] ?? "";
    const projectText = r[19] ?? "";
    const statusFromR = classify(lastHolderText);
    const statusFromT = classify(projectText);
    const status = statusFromR ?? statusFromT ?? "AKTIF";
    const noteParts = [
      statusFromR ? lastHolderText : "",
      statusFromT ? projectText : "",
      r[20] ?? "",
    ].filter(Boolean);

    const pi = (n: number) => r[11 + n] || null;
    const data: ImportRowData = {
      sequenceNo,
      kodeSby,
      kodeJkt,
      item: r[3] || "Laptop",
      processor: r[4] || null,
      ram: r[5] || null,
      ssd: r[6] || null,
      hdd: r[7] || null,
      vga: r[8] || null,
      lcd: r[9] || null,
      pi1: pi(1), pi2: pi(2), pi3: pi(3), pi4: pi(4), pi5: pi(5),
      status,
      currentHolder: !statusFromR && lastHolderText ? lastHolderText : null,
      jabatan: r[18] || null,
      proyek: !statusFromT && projectText ? projectText : null,
      notes: noteParts.length ? noteParts.join(" / ") : null,
    };

    let rowOk = true;
    for (const [field, limit] of TEXT_LIMITS) {
      const v = data[field];
      if (typeof v === "string" && v.length > limit) {
        errors.push({ row: rowNumber, message: `Kolom ${field} melebihi ${limit} karakter.` });
        rowOk = false;
      }
    }
    const dup = (map: Map<string | number, number>, key: string | number | null, label: string) => {
      if (key == null) return;
      const prev = map.get(key);
      if (prev != null) {
        errors.push({ row: rowNumber, message: `${label} "${key}" duplikat dengan baris ${prev} di dalam file.` });
        rowOk = false;
      } else map.set(key, rowNumber);
    };
    dup(seenSeq, sequenceNo, "Nomor urut");
    dup(seenSby, kodeSby, "Kode SBY");
    dup(seenJkt, kodeJkt, "Kode JKT");

    if (rowOk) rows.push({ ...data, rowNumber });
  }

  if (rows.length === 0 && errors.length === 0) {
    throw new Error("Tidak ada baris data yang terbaca mulai baris ke-9.");
  }
  return { rows, errors, sheetName };
}

const DATA_FIELDS = Object.keys({
  sequenceNo: 0, kodeSby: "", kodeJkt: "", item: "", processor: "", ram: "", ssd: "", hdd: "",
  vga: "", lcd: "", pi1: "", pi2: "", pi3: "", pi4: "", pi5: "", status: "",
  currentHolder: "", jabatan: "", proyek: "", notes: "",
} as ImportRowData) as (keyof ImportRowData)[];

function norm(v: string | number | null | undefined): string | number | null {
  return v === undefined ? null : v;
}

/** Buat rencana perubahan terhadap data existing (diambil sekali oleh pemanggil). */
export function buildImportPlan(rows: ParsedRow[], existing: ExistingLaptop[], mode: ImportMode): ImportPlan {
  const bySby = new Map<string, ExistingLaptop>();
  const byJkt = new Map<string, ExistingLaptop>();
  const bySeq = new Map<number, ExistingLaptop>();
  for (const e of existing) {
    if (e.kodeSby) bySby.set(e.kodeSby, e);
    if (e.kodeJkt) byJkt.set(e.kodeJkt, e);
    if (e.sequenceNo != null) bySeq.set(e.sequenceNo, e);
  }

  const entries: PlanEntry[] = [];
  const counts = { create: 0, update: 0, unchanged: 0, skip: 0 };

  for (const row of rows) {
    const { rowNumber, ...data } = row;
    const label = data.kodeSby || data.kodeJkt || data.item;
    const match =
      (data.kodeSby ? bySby.get(data.kodeSby) : undefined) ??
      (data.kodeJkt ? byJkt.get(data.kodeJkt) : undefined) ??
      bySeq.get(data.sequenceNo);

    if (!match) {
      entries.push({ rowNumber, action: "create", label, data, changes: {} });
      counts.create++;
      continue;
    }
    if (mode === "add-only") {
      entries.push({ rowNumber, action: "skip", laptopId: match.id, label, data, changes: {} });
      counts.skip++;
      continue;
    }
    const changes: PlanEntry["changes"] = {};
    for (const f of DATA_FIELDS) {
      const from = norm(match[f]);
      const to = norm(data[f]);
      if (from !== to) changes[f] = { from, to };
    }
    const action = Object.keys(changes).length ? "update" : "unchanged";
    entries.push({ rowNumber, action, laptopId: match.id, label, data, changes });
    counts[action]++;
  }

  return { entries, counts };
}

type Tx = {
  laptop: PrismaClient["laptop"];
  handoverHistory: PrismaClient["handoverHistory"];
};

/** Terapkan rencana di dalam transaksi pemanggil. Mengembalikan hitungan akhir. */
export async function applyImportPlan(tx: Tx, plan: ImportPlan) {
  const result = { created: 0, updated: 0, unchanged: 0, skipped: 0 };

  for (const entry of plan.entries) {
    if (entry.action === "skip") { result.skipped++; continue; }

    let laptopId: number;
    if (entry.action === "create") {
      const created = await tx.laptop.create({ data: entry.data, select: { id: true } });
      laptopId = created.id;
      result.created++;
    } else {
      laptopId = entry.laptopId!;
      if (entry.action === "update") {
        await tx.laptop.update({ where: { id: laptopId }, data: entry.data });
        result.updated++;
      } else result.unchanged++;
    }

    // Riwayat timeline dari PI dibangun ulang; riwayat tanpa legSequence
    // (serah terima manual lewat aplikasi) tidak disentuh.
    await tx.handoverHistory.deleteMany({
      where: { laptopId, legSequence: { not: null } },
    });
    const legs = [entry.data.pi1, entry.data.pi2, entry.data.pi3, entry.data.pi4, entry.data.pi5]
      .map((holder, i) => ({ holder: holder ?? "", legSequence: i + 1 }))
      .filter((l) => l.holder !== "" && l.holder !== (entry.data.currentHolder ?? ""));
    if (legs.length) {
      await tx.handoverHistory.createMany({ data: legs.map((l) => ({ laptopId, ...l })) });
    }
  }

  return result;
}
