"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/preparation", label: "Preparation" },
  { href: "/logistics", label: "Planning" },
  { href: "/new-hunt", label: "New Hunt" },
  { href: "/gear", label: "Gear" },
  { href: "/scouting", label: "Scouting" },
  { href: "/travel", label: "Travel" },
  { href: "/budget", label: "Budget" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0b0d0c] text-stone-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <header className="rounded-full border border-white/10 bg-stone-950/80 px-4 py-3 shadow-lg shadow-black/35 backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10 text-sm font-semibold text-amber-200">
                WP
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-50">Waypoint</p>
                <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Multi-hunt expedition planner</p>
              </div>
            </Link>

            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`rounded-full border px-3 py-2 text-sm transition duration-200 ${pathname === item.href ? "border-emerald-400/30 bg-emerald-400/12 text-white shadow-[0_8px_24px_rgba(16,185,129,0.16)]" : "border-white/10 bg-stone-900/70 text-stone-200 hover:border-white/20 hover:bg-stone-800 hover:text-white"}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
