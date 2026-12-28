import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, checkCredentials, createSessionToken } from "@/lib/auth";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const u = String(form?.get("username") ?? "");
  const p = String(form?.get("password") ?? "");
  const next = String(form?.get("next") ?? "/");
  const dest = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (!checkCredentials(u, p)) {
    return NextResponse.redirect(new URL("/login?error=1", req.url), 303);
  }
  const res = NextResponse.redirect(new URL(dest, req.url), 303);
  res.cookies.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
