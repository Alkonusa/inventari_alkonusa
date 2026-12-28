import type { Metadata } from "next";
import "./globals.css";
import { Topbar } from "@/components/layout/topbar";

export const metadata: Metadata = {
  title: "Inventaris Laptop ATI — PT. Alkonusa Teknik Interkon",
  description: "Sistem Inventaris Laptop PT. Alkonusa Teknik Interkon (ATI)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <Topbar />
        <main className="min-w-0">
          <div className="mx-auto w-full max-w-[1600px] min-w-0 px-3 py-4 sm:px-4">{children}</div>
        </main>
      </body>
    </html>
  );
}
