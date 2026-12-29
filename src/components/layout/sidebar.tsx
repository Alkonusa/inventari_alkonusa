"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Laptop,
  PlusCircle,
  LogOut,
  Moon,
  Sun,
  Users,
  ScrollText,
  FileUp,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  FileSpreadsheet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/laptops", label: "Master Laptop", icon: Laptop },
  { href: "/laptops/new", label: "Tambah Laptop", icon: PlusCircle },
  { href: "/laptops/import", label: "Import Excel", icon: FileUp },
  { href: "/api/export", label: "Export Excel", icon: FileSpreadsheet },
  { href: "/accounts", label: "Akun", icon: Users },
  { href: "/activity", label: "Log Aktivitas", icon: ScrollText },
];

function useTheme() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const dark = localStorage.getItem("theme") === "dark";
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);
  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };
  return { isDark, toggle };
}

export function Sidebar({ user }: { user: { username: string; name: string } | null }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isDark, toggle } = useTheme();

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (!user) return null;

  const isActive = (href: string) =>
    href.startsWith("/api/")
      ? false
      : href === "/"
        ? pathname === "/"
        : href === "/laptops"
          ? pathname === "/laptops"
          : pathname.startsWith(href);

  const linkCls = (active: boolean, hideLabel: boolean) =>
    cn(
      "flex items-center rounded-[12px] px-3 py-2.5 text-sm font-medium transition-all duration-200 border border-transparent",
      hideLabel ? "justify-center" : "gap-2.5",
      active
        ? "bg-[rgb(var(--color-accent))] text-white shadow-[var(--shadow-neumo-inset)]"
        : "text-[rgb(var(--color-foreground-main))] hover:shadow-[var(--shadow-neumo-light)] active:shadow-[var(--shadow-neumo-inset)]"
    );

  const renderNav = (hideLabel: boolean, onNavigate?: () => void) => (
    <>
      {NAV.map((item) =>
        item.href.startsWith("/api/") ? (
          <a key={item.href} href={item.href} className={linkCls(false, hideLabel)} title={hideLabel ? item.label : undefined} onClick={onNavigate}>
            <item.icon className="size-4 shrink-0" />
            {!hideLabel && item.label}
          </a>
        ) : (
          <Link key={item.href} href={item.href} className={linkCls(isActive(item.href), hideLabel)} title={hideLabel ? item.label : undefined} onClick={onNavigate} aria-current={isActive(item.href) ? "page" : undefined}>
            <item.icon className="size-4 shrink-0" />
            {!hideLabel && item.label}
          </Link>
        )
      )}
    </>
  );

  const renderFooter = (hideLabel: boolean, onNavigate?: () => void) => (
    <div className="space-y-1.5">
      <div className={cn("rounded-[12px] px-3 py-2.5 shadow-[var(--shadow-neumo-inset)]", hideLabel && "flex justify-center px-0")} title={`${user.name} (${user.username})`}>
        {hideLabel ? (
          <span className="text-sm font-bold text-[rgb(var(--color-accent))]" aria-hidden="true">
            {user.name.charAt(0).toUpperCase()}
          </span>
        ) : (
          <>
            <p className="truncate text-sm font-semibold leading-tight text-[rgb(var(--color-foreground-main))]">{user.name}</p>
            <p className="truncate text-xs text-[rgb(var(--color-foreground-secondary))]">@{user.username}</p>
          </>
        )}
      </div>
      <button type="button" onClick={toggle} className={linkCls(false, hideLabel)} aria-label="Ganti tema" title={hideLabel ? "Ganti tema" : undefined}>
        {isDark ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />}
        {!hideLabel && (isDark ? "Mode Terang" : "Mode Gelap")}
      </button>
      <form action="/api/auth/logout" method="post">
        <button type="submit" className={cn(linkCls(false, hideLabel), "w-full text-left")} title={hideLabel ? "Logout" : undefined}>
          <LogOut className="size-4 shrink-0" />
          {!hideLabel && "Logout"}
        </button>
      </form>
    </div>
  );

  const brand = (hideLabel: boolean) => (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[rgb(var(--color-accent))] text-white shadow-[var(--shadow-neumo-light)]">
        <Laptop className="size-4" />
      </span>
      {!hideLabel && (
        <span className="leading-tight">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-[rgb(var(--color-foreground-secondary))]">
            PT. Alkonusa Teknik Interkon
          </span>
          <span className="block text-sm font-bold text-[rgb(var(--color-foreground-main))]">Inventaris Laptop ATI</span>
        </span>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[rgb(var(--color-border))] bg-[rgb(var(--color-background))] px-4 py-3 lg:hidden">
        {brand(false)}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="rounded-[12px] border border-[rgb(var(--color-border))] p-2.5 text-[rgb(var(--color-foreground-main))] shadow-[var(--shadow-neumo-light)] active:shadow-[var(--shadow-neumo-inset)]"
          aria-label="Buka menu navigasi"
          aria-expanded={drawerOpen}
        >
          <Menu className="size-5" />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[rgb(var(--color-border))] bg-[rgb(var(--color-background))] transition-[width] duration-200 lg:flex",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className={cn("flex items-center border-b border-[rgb(var(--color-border))] p-4", collapsed && "justify-center px-2")}>
          {brand(collapsed)}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3" aria-label="Navigasi utama">
          {renderNav(collapsed)}
        </nav>
        <div className="border-t border-[rgb(var(--color-border))] p-2.5">
          {renderFooter(collapsed)}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={cn(linkCls(false, collapsed), "mt-1.5 w-full")}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            aria-expanded={!collapsed}
          >
            {collapsed ? <PanelLeftOpen className="size-4 shrink-0" /> : <PanelLeftClose className="size-4 shrink-0" />}
            {!collapsed && "Ciutkan"}
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[rgb(var(--color-background))] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[rgb(var(--color-border))] p-4">
              {brand(false)}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-[12px] border border-[rgb(var(--color-border))] p-2 text-[rgb(var(--color-foreground-main))] shadow-[var(--shadow-neumo-light)] active:shadow-[var(--shadow-neumo-inset)]"
                aria-label="Tutup menu navigasi"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3" aria-label="Navigasi utama">
              {renderNav(false, () => setDrawerOpen(false))}
            </nav>
            <div className="border-t border-[rgb(var(--color-border))] p-2.5">{renderFooter(false)}</div>
          </aside>
        </div>
      )}
    </>
  );
}
