import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import "./globals.css";
import { Topbar } from "@/components/layout/topbar";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Inventaris Laptop ATI — PT. Alkonusa Teknik Interkon",
  description: "Sistem Inventaris Laptop PT. Alkonusa Teknik Interkon (ATI)",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = (await headers()).get("x-pathname") ?? "/";
  const user = await getCurrentUser().catch(() => null);
  if (!user && pathname !== "/login") redirect("/login");
  if (user && pathname === "/login") redirect("/");

  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <Topbar user={user ? { username: user.username, name: user.name } : null} />
        <main className="min-w-0">
          <div className="mx-auto w-full max-w-[1600px] min-w-0 px-3 py-4 sm:px-4">{children}</div>
        </main>
      </body>
    </html>
  );
}
