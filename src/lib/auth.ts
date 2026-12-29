import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { verifyPassword } from "./password";

import { SESSION_COOKIE, SESSION_MAX_AGE } from "./auth-constants";

export { verifyPassword };
export { SESSION_COOKIE, SESSION_MAX_AGE };

export type SessionUser = { id: number; username: string; name: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function normalizeUsername(u: string) {
  return u.trim().toLowerCase();
}

/** Verifikasi kredensial ke tabel User. Mengembalikan user bila cocok. */
export async function authenticate(username: string, password: string): Promise<SessionUser | null> {
  if (!username || !password) return null;
  const user = await prisma.user.findUnique({
    where: { username: normalizeUsername(username) },
    select: { id: true, username: true, name: true, passwordHash: true },
  });
  if (!user) return null;
  if (!(await verifyPassword(password, user.passwordHash))) return null;
  return { id: user.id, username: user.username, name: user.name };
}

/** Buat sesi baru di database, kembalikan token mentah untuk cookie. */
export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_MAX_AGE * 1000),
    },
  });
  return token;
}

export async function getUserByToken(token?: string | null): Promise<SessionUser | null> {
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, username: true, name: true } } },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return session.user;
}

export async function deleteSession(token?: string | null) {
  if (!token) return;
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } }).catch(() => {});
}

/** User dari cookie sesi saat ini, atau null bila belum login / kedaluwarsa. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return getUserByToken(token);
}

/** Wajib login untuk server action/route halaman; redirect ke /login bila tidak. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
