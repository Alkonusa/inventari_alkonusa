import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-constants";

// Middleware hanya gerbang cepat berbasis keberadaan cookie (Edge tidak bisa
// query database). Pemeriksaan sesi yang sebenarnya dilakukan server-side di
// layout (getCurrentUser), server action, dan route API.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const res = NextResponse.next();
  res.headers.set("x-pathname", pathname);

  if (pathname === "/login") return res;
  if (req.cookies.get(SESSION_COOKIE)?.value) return res;

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  if (pathname !== "/") url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api/auth|api/import|api/health|_next/static|_next/favicon.ico|favicon.ico).*)"],
};
