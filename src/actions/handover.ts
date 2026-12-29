"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { handoverSchema, type FormState } from "@/lib/validation";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

function toNull(v: string | null | undefined) {
  return v && v.trim() !== "" ? v.trim() : null;
}

/**
 * Serah terima: simpan pemegang lama ke HandoverHistory, lalu perbarui
 * currentHolder/jabatan/proyek/status/notes di Laptop — dalam satu transaksi.
 */
export async function handoverAction(
  laptopId: number,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const actor = await requireUser();
  const parsed = handoverSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;

  const current = await prisma.laptop.findUnique({ where: { id: laptopId } });
  if (!current) return { ok: false, message: "Laptop tidak ditemukan." };

  await prisma.$transaction(async (tx) => {
    await tx.handoverHistory.create({
      data: {
        laptopId,
        holder: current.currentHolder,
        jabatan: current.jabatan,
        proyek: current.proyek,
        status: current.status,
        notes: current.notes,
      },
    });
    await tx.laptop.update({
      where: { id: laptopId },
      data: {
        currentHolder: d.currentHolder,
        jabatan: toNull(d.jabatan),
        proyek: toNull(d.proyek),
        status: d.status,
        notes: toNull(d.notes),
      },
    });
    const label = current.kodeSby || current.kodeJkt || current.item;
    await logActivity(
      {
        actor,
        action: "LAPTOP_HANDOVER",
        entityType: "Laptop",
        entityId: laptopId,
        summary: `Serah terima laptop ${label}: ${current.currentHolder ?? "—"} → ${d.currentHolder}`,
        metadata: {
          fromHolder: current.currentHolder,
          toHolder: d.currentHolder,
          proyek: toNull(d.proyek),
          status: d.status,
        },
      },
      tx,
    );
  });

  revalidatePath(`/laptops/${laptopId}`);
  revalidatePath("/laptops");
  revalidatePath("/");
  return { ok: true, message: "Serah terima berhasil disimpan." };
}
