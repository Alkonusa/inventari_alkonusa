"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { normalizeUsername, requireUser } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { accountSchema, type FormState } from "@/lib/validation";
import { logActivity } from "@/lib/activity";

export async function createAccountAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireUser();
  const parsed = accountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const username = normalizeUsername(d.username);

  const existing = await prisma.user.findUnique({ where: { username }, select: { id: true } });
  if (existing) {
    return { ok: false, errors: { username: ["Username sudah dipakai."] } };
  }

  const passwordHash = await hashPassword(d.password);
  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.user.create({
      data: { username, name: d.name, passwordHash },
      select: { id: true, username: true, name: true },
    });
    await logActivity(
      {
        actor,
        action: "ACCOUNT_CREATED",
        entityType: "User",
        entityId: row.id,
        summary: `Menambah akun ${row.username} (${row.name})`,
        metadata: { username: row.username, name: row.name },
      },
      tx,
    );
    return row;
  });

  revalidatePath("/accounts");
  revalidatePath("/activity");
  return { ok: true, message: `Akun ${created.username} berhasil dibuat.` };
}

export async function deleteAccountAction(id: number) {
  const actor = await requireUser();
  if (id === actor.id) throw new Error("Tidak bisa menghapus akun yang sedang dipakai login.");

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, username: true, name: true },
  });
  if (!target) throw new Error("Akun tidak ditemukan.");

  const count = await prisma.user.count();
  if (count <= 1) throw new Error("Akun terakhir tidak bisa dihapus.");

  await prisma.$transaction(async (tx) => {
    await tx.user.delete({ where: { id } });
    await logActivity(
      {
        actor,
        action: "ACCOUNT_DELETED",
        entityType: "User",
        entityId: id,
        summary: `Menghapus akun ${target.username} (${target.name})`,
        metadata: { username: target.username, name: target.name },
      },
      tx,
    );
  });

  revalidatePath("/accounts");
  revalidatePath("/activity");
}
