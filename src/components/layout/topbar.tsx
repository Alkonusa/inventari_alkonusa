"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Laptop, PlusCircle, FileSpreadsheet, LogOut, Moon, Sun, Users, ScrollText, FileUp } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/laptops", label: "Master Laptop", icon: Laptop },
  { href: "/laptops/new", label: "Tambah Laptop", icon: PlusCircle },
  { href: "/laptops/import", label: "Import Excel", icon: FileUp },
  { href: "/accounts", label: "Akun", icon: Users },
  { href: "/activity", label: "Log Aktivitas", icon: ScrollText },
];

export function Topbar({ user }: { user: { username: string; name: string } | null }) {
  const pathname = usePathname();
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const dark = localStorage.getItem("theme") === "dark";
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  if (pathname === "/login" || !user) return null;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const linkClass = (active: boolean) =>
    cn(
      "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-all duration-200",
      active ? "bg-zinc-900 text-zinc-50 shadow-sm" : "text-zinc-700 hover:bg-zinc-100"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
        <div className="mr-auto leading-tight">
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider">PT. Alkonusa Teknik Interkon</p>
          <p className="text-sm font-semibold text-zinc-900">Sistem Inventaris Laptop ATI</p>
        </div>
        <nav className="flex flex-wrap items-center gap-1">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(isActive(item.href))}>
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
          <a href="/api/export" className={linkClass(false)}>
            <FileSpreadsheet className="size-4" />
            Export Excel
          </a>
          <span
            className="hidden items-center rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 lg:inline-flex"
            title={user.name}
          >
            {user.name} ({user.username})
          </span>
          <button
            type="button"
            onClick={() => {
              const next = !isDark;
              setIsDark(next);
              localStorage.setItem("theme", next ? "dark" : "light");
              document.documentElement.classList.toggle("dark", next);
            }}
            className={linkClass(false)}
            aria-label="Ganti tema"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <form action="/api/auth/logout" method="post">
            <button type="submit" className={linkClass(false)}>
              <LogOut className="size-4" />
              Logout
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
