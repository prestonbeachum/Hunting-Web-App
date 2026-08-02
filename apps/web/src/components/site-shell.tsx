import Link from "next/link";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/logistics", label: "Planning" },
  { href: "/customize", label: "Customize" },
  { href: "/#gear", label: "Gear" },
  { href: "/#scouting", label: "Scouting" },
  { href: "/#travel", label: "Travel" },
  { href: "/#budget", label: "Budget" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(201,157,66,0.18),_transparent_34%),radial-gradient(circle_at_80%_10%,_rgba(74,111,92,0.22),_transparent_30%),linear-gradient(135deg,_#06100c_0%,_#111a15_48%,_#172219_100%)] text-stone-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <header className="rounded-full border border-white/10 bg-stone-950/70 px-4 py-3 shadow-lg shadow-black/20 backdrop-blur">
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
                  className="rounded-full border border-white/10 bg-stone-900/80 px-3 py-2 text-sm text-stone-200 transition hover:border-emerald-400/30 hover:text-white"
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
