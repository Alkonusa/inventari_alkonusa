import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parseExcelBuffer, buildImportPlan, type ImportMode } from "@/lib/excel-import";
import { cleanupImportTmp, saveImportTmp } from "@/lib/import-tmp";

export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 2000;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

/**
 * Terima file .xlsx, validasi, dan kembalikan pratinjau.
 * Tidak menulis data apa pun ke database; file disimpan sementara
 * (±15 menit) untuk dipakai saat konfirmasi.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return json({ ok: false, error: "Sesi berakhir, silakan login kembali." }, 401);

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const modeRaw = String(form?.get("mode") ?? "sync");
  const mode: ImportMode = modeRaw === "add-only" ? "add-only" : "sync";

  if (!(file instanceof File)) return json({ ok: false, error: "File belum dipilih." }, 400);
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return json({ ok: false, error: "File harus berformat .xlsx." }, 400);
  }
  if (file.size === 0) return json({ ok: false, error: "File kosong." }, 400);
  if (file.size > MAX_FILE_BYTES) {
    return json({ ok: false, error: "Ukuran file melebihi 5 MB." }, 400);
  }

  const buf = Buffer.from(await file.arrayBuffer());

  let parsed;
  try {
    parsed = parseExcelBuffer(buf);
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : "File tidak dapat dibaca." }, 400);
  }
  if (parsed.rows.length > MAX_ROWS) {
    return json({ ok: false, error: `Jumlah baris data (${parsed.rows.length}) melebihi batas ${MAX_ROWS}.` }, 400);
  }

  if (parsed.errors.length > 0) {
    return json({
      ok: false,
      error: "File mengandung baris bermasalah. Perbaiki file lalu unggah ulang — tidak ada data yang diubah.",
      sheetName: parsed.sheetName,
      errors: parsed.errors.slice(0, 100),
      errorCount: parsed.errors.length,
      totalRows: parsed.rows.length,
    });
  }

  const existing = await prisma.laptop.findMany({
    select: {
      id: true, sequenceNo: true, kodeSby: true, kodeJkt: true, item: true,
      processor: true, ram: true, ssd: true, hdd: true, vga: true, lcd: true,
      pi1: true, pi2: true, pi3: true, pi4: true, pi5: true,
      status: true, currentHolder: true, jabatan: true, proyek: true, notes: true,
    },
  });
  const plan = buildImportPlan(parsed.rows, existing, mode);

  await cleanupImportTmp().catch(() => {});
  const token = randomUUID();
  await saveImportTmp(token, buf, {
    fileName: file.name.slice(0, 200),
    mode,
    actorId: user.id,
    createdAt: Date.now(),
  });

  const samples = plan.entries
    .filter((e) => e.action === "create" || e.action === "update")
    .slice(0, 10)
    .map((e) => ({
      rowNumber: e.rowNumber,
      action: e.action,
      label: e.label,
      item: e.data.item,
      changes: e.changes,
    }));

  return json({
    ok: true,
    token,
    fileName: file.name,
    sheetName: parsed.sheetName,
    mode,
    totalRows: parsed.rows.length,
    counts: plan.counts,
    samples,
  });
}
