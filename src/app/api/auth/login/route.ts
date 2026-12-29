import { NextResponse } from "next/server";
import { authenticate, createSession, normalizeUsername } from "@/lib/auth";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth-constants";
import { logActivity, requestMeta } from "@/lib/activity";

// Batas percobaan gagal per username+IP dalam jendela 15 menit (in-memory).
const attempts = new Map<string, { count: number; resetAt: number }>();
function tooManyAttempts(key: string) {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || rec.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  rec.count += 1;
  return rec.count > 10;
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const u = String(form?.get("username") ?? "");
  const p = String(form?.get("password") ?? "");
  const next = String(form?.get("next") ?? "/");
  const dest = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const meta = await requestMeta();
  const key = `${normalizeUsername(u)}|${meta.ipAddress ?? "?"}`;

  // Redirect relatif: req.url di standalone memakai HOSTNAME=0.0.0.0 (bind address),
  // jadi URL absolut dari situ menghasilkan Location http://0.0.0.0:3000/ yang tidak bisa dibuka browser.
  const user = tooManyAttempts(key) ? null : await authenticate(u, p);
  if (!user) {
    await logActivity({
      actor: null,
      actorUsername: normalizeUsername(u).slice(0, 80) || "(kosong)",
      action: "LOGIN_FAILED",
      summary: `Login gagal: ${normalizeUsername(u) || "(kosong)"}`,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    }).catch(() => {});
    return new NextResponse(null, { status: 303, headers: { Location: "/login?error=1" } });
  }

  attempts.delete(key);
  const token = await createSession(user.id);
  await logActivity({
    actor: user,
    action: "LOGIN_SUCCESS",
    summary: `Login berhasil: ${user.username}`,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  }).catch(() => {});

  const res = new NextResponse(null, { status: 303, headers: { Location: dest } });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE,
    // Secure hanya bila request memang HTTPS (atau dipaksa via AUTH_COOKIE_SECURE=true/false),
    // supaya login lewat http://localhost / IP LAN tetap menyimpan cookie.
    secure: process.env.AUTH_COOKIE_SECURE
      ? process.env.AUTH_COOKIE_SECURE === "true"
      : req.headers.get("x-forwarded-proto") === "https" || req.url.startsWith("https://"),
  });
  return res;
}
