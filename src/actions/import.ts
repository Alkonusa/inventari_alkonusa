"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { parseExcelBuffer, buildImportPlan, applyImportPlan } from "@/lib/excel-import";
import { deleteImportTmp, readImportTmp } from "@/lib/import-tmp";
import { logActivity } from "@/lib/activity";
import type { FormState } from "@/lib/validation";

const EXISTING_SELECT = {
  id: true, sequenceNo: true, kodeSby: true, kodeJkt: true, item: true,
  processor: true, ram: true, ssd: true, hdd: true, vga: true, lcd: true,
  pi1: true, pi2: true, pi3: true, pi4: true, pi5: true,
  status: true, currentHolder: true, jabatan: true, proyek: true, notes: true,
} as const;

/** Terapkan impor dari file sementara hasil pratinjau. Token sekali pakai. */
export async function confirmImportAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireUser();
  const token = String(formData.get("token") ?? "");

  const tmp = await readImportTmp(token);
  if (!tmp) {
    return { ok: false, message: "File pratinjau tidak ditemukan atau sudah kedaluwarsa (15 menit). Unggah ulang file." };
  }
  if (tmp.meta.actorId !== actor.id) {
    return { ok: false, message: "File pratinjau ini dibuat oleh akun lain." };
  }

  let parsed;
  try {
    parsed = parseExcelBuffer(tmp.buf);
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "File tidak dapat dibaca." };
  }
  if (parsed.errors.length > 0) {
    return { ok: false, message: `File mengandung ${parsed.errors.length} baris bermasalah. Perbaiki file lalu unggah ulang.` };
  }

  const existing = await prisma.laptop.findMany({ select: EXISTING_SELECT });
  const plan = buildImportPlan(parsed.rows, existing, tmp.meta.mode);

  const result = await prisma.$transaction(
    async (tx) => {
      const counts = await applyImportPlan(tx, plan);
      await logActivity(
        {
          actor,
          action: "LAPTOP_IMPORTED",
          entityType: "Laptop",
          summary: `Impor Excel ${tmp.meta.fileName} (${tmp.meta.mode === "add-only" ? "tambah baru saja" : "sinkron"}): ${counts.created} baru, ${counts.updated} diperbarui, ${counts.unchanged} tidak berubah, ${counts.skipped} dilewati`,
          metadata: { fileName: tmp.meta.fileName, mode: tmp.meta.mode, ...counts },
        },
        tx,
      );
      return counts;
    },
    { timeout: 120_000 },
  );

  await deleteImportTmp(token);
  revalidatePath("/laptops");
  revalidatePath("/");
  revalidatePath("/activity");
  return {
    ok: true,
    message: `Impor selesai: ${result.created} laptop baru, ${result.updated} diperbarui, ${result.unchanged} tidak berubah${result.skipped ? `, ${result.skipped} dilewati` : ""}.`,
  };
}

/** Batalkan pratinjau dan hapus file sementaranya. */
export async function cancelImportAction(token: string): Promise<FormState> {
  await requireUser();
  await deleteImportTmp(token);
  return { ok: true, message: "Pratinjau dibatalkan, file sementara dihapus." };
}
