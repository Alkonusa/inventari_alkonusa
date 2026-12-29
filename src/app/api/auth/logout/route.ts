import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { deleteSession, getUserByToken } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/auth-constants";
import { logActivity, requestMeta } from "@/lib/activity";

export async function POST() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const user = await getUserByToken(token).catch(() => null);
  await deleteSession(token).catch(() => {});
  if (user) {
    const meta = await requestMeta();
    await logActivity({
      actor: user,
      action: "LOGOUT",
      summary: `Logout: ${user.username}`,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    }).catch(() => {});
  }
  const res = new NextResponse(null, { status: 303, headers: { Location: "/login" } });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
