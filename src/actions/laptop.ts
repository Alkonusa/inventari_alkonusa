"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { laptopSchema, type FormState, type LaptopInput } from "@/lib/validation";
import { PI_FIELDS } from "@/lib/pi";
import { requireUser } from "@/lib/auth";
import { diffSummary, formatDiff, logActivity } from "@/lib/activity";

function laptopLabel(row: { kodeSby?: string | null; kodeJkt?: string | null; item?: string | null; id?: number }) {
  return row.kodeSby || row.kodeJkt || row.item || `ID ${row.id ?? "?"}`;
}

function toNull(v: string | null | undefined) {
  return v && v.trim() !== "" ? v.trim() : null;
}

function errorMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : "";
  if (msg.includes("Unique constraint")) {
    if (msg.includes("kodeJkt")) return "Kode JKT sudah dipakai laptop lain.";
    return "Kode SBY sudah dipakai laptop lain.";
  }
  return "Gagal menyimpan laptop.";
}

function toData(d: LaptopInput) {
  return {
    kodeSby: toNull(d.kodeSby),
    kodeJkt: toNull(d.kodeJkt),
    item: d.item,
    processor: toNull(d.processor),
    ram: toNull(d.ram),
    ssd: toNull(d.ssd),
    hdd: toNull(d.hdd),
    vga: toNull(d.vga),
    lcd: toNull(d.lcd),
    ...Object.fromEntries(PI_FIELDS.map((f) => [f, toNull(d[f])])),
    status: d.status,
    currentHolder: toNull(d.currentHolder),
    jabatan: toNull(d.jabatan),
    proyek: toNull(d.proyek),
    notes: toNull(d.notes),
  };
}

async function nextSequenceNo(tx: { laptop: typeof prisma.laptop }): Promise<number> {
  const last = await tx.laptop.findFirst({
    orderBy: { sequenceNo: "desc" },
    select: { sequenceNo: true },
  });
  return (last?.sequenceNo ?? 0) + 1;
}

export async function createLaptopAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const actor = await requireUser();
  const parsed = laptopSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  try {
    const row = await prisma.$transaction(async (tx) => {
      const created = await tx.laptop.create({
        data: { ...toData(parsed.data), sequenceNo: await nextSequenceNo(tx) },
      });
      await logActivity(
        {
          actor,
          action: "LAPTOP_CREATED",
          entityType: "Laptop",
          entityId: created.id,
          summary: `Menambah laptop ${laptopLabel(created)} (${created.item})`,
          metadata: { kodeSby: created.kodeSby, kodeJkt: created.kodeJkt, item: created.item, status: created.status },
        },
        tx,
      );
      return created;
    });
    revalidatePath("/laptops");
    revalidatePath("/");
    redirect(`/laptops/${row.id}`);
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    return { ok: false, message: errorMessage(e) };
  }
}

export async function updateLaptopAction(
  id: number,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const actor = await requireUser();
  const parsed = laptopSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.laptop.findUnique({ where: { id } });
      if (!current) throw new Error("NOT_FOUND");
      const data = toData(parsed.data);
      await tx.laptop.update({
        where: { id },
        data: {
          ...data,
          ...(current.sequenceNo == null
            ? { sequenceNo: await nextSequenceNo(tx) }
            : {}),
        },
      });
      const diff = diffSummary(current as unknown as Record<string, unknown>, data);
      await logActivity(
        {
          actor,
          action: "LAPTOP_UPDATED",
          entityType: "Laptop",
          entityId: id,
          summary: `Mengubah laptop ${laptopLabel(current)}: ${formatDiff(diff)}`,
          metadata: { diff },
        },
        tx,
      );
    });
    revalidatePath("/laptops");
    revalidatePath("/");
    revalidatePath(`/laptops/${id}`);
    redirect(`/laptops/${id}`);
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return { ok: false, message: "Laptop tidak ditemukan." };
    }
    return { ok: false, message: errorMessage(e) };
  }
}

/**
 * Simpan edit inline dari tabel Master Laptop. `input` adalah draft objek
 * dari komponen klien; divalidasi ulang di server sebelum disimpan.
 */
export async function updateLaptopInlineAction(
  id: number,
  input: unknown
): Promise<FormState> {
  const actor = await requireUser();
  const parsed = laptopSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  try {
    const data = toData(parsed.data);
    await prisma.$transaction(async (tx) => {
      const current = await tx.laptop.findUnique({ where: { id } });
      if (!current) throw new Error("NOT_FOUND");
      await tx.laptop.update({ where: { id }, data });
      const diff = diffSummary(current as unknown as Record<string, unknown>, data);
      await logActivity(
        {
          actor,
          action: "LAPTOP_UPDATED_INLINE",
          entityType: "Laptop",
          entityId: id,
          summary: `Mengubah laptop ${laptopLabel(current)} (inline): ${formatDiff(diff)}`,
          metadata: { diff },
        },
        tx,
      );
    });
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return { ok: false, message: "Laptop tidak ditemukan." };
    }
    return { ok: false, message: errorMessage(e) };
  }
  revalidatePath("/laptops");
  revalidatePath("/");
  revalidatePath(`/laptops/${id}`);
  return { ok: true, message: "Perubahan tersimpan." };
}

export async function deleteLaptopAction(id: number) {
  const actor = await requireUser();
  const target = await prisma.laptop.findUnique({
    where: { id },
    select: { id: true, kodeSby: true, kodeJkt: true, item: true },
  });
  if (!target) redirect("/laptops");
  await prisma.$transaction(async (tx) => {
    await tx.laptop.delete({ where: { id } });
    await logActivity(
      {
        actor,
        action: "LAPTOP_DELETED",
        entityType: "Laptop",
        entityId: id,
        summary: `Menghapus laptop ${laptopLabel(target)} (${target.item})`,
        metadata: { kodeSby: target.kodeSby, kodeJkt: target.kodeJkt, item: target.item },
      },
      tx,
    );
  });
  revalidatePath("/laptops");
  revalidatePath("/");
  redirect("/laptops");
}
