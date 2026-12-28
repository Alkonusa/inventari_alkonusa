"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { laptopSchema, type FormState, type LaptopInput } from "@/lib/validation";
import { PI_FIELDS } from "@/lib/pi";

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
  const parsed = laptopSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  try {
    const row = await prisma.$transaction(async (tx) => {
      return tx.laptop.create({
        data: { ...toData(parsed.data), sequenceNo: await nextSequenceNo(tx) },
      });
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
  const parsed = laptopSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.laptop.findUnique({
        where: { id },
        select: { sequenceNo: true },
      });
      if (!current) throw new Error("NOT_FOUND");
      await tx.laptop.update({
        where: { id },
        data: {
          ...toData(parsed.data),
          ...(current.sequenceNo == null
            ? { sequenceNo: await nextSequenceNo(tx) }
            : {}),
        },
      });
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
  const parsed = laptopSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  try {
    const current = await prisma.laptop.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!current) return { ok: false, message: "Laptop tidak ditemukan." };
    await prisma.laptop.update({ where: { id }, data: toData(parsed.data) });
  } catch (e) {
    return { ok: false, message: errorMessage(e) };
  }
  revalidatePath("/laptops");
  revalidatePath("/");
  revalidatePath(`/laptops/${id}`);
  return { ok: true, message: "Perubahan tersimpan." };
}

export async function deleteLaptopAction(id: number) {
  await prisma.laptop.delete({ where: { id } });
  revalidatePath("/laptops");
  revalidatePath("/");
  redirect("/laptops");
}
