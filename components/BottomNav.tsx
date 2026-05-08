"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Dumbbell, Apple, LayoutDashboard, Settings } from "lucide-react";

const tabs = [
  { href: "/", label: "Timeline", icon: Clock },
  { href: "/gym", label: "Gym", icon: Dumbbell },
  { href: "/diet", label: "Diet", icon: Apple },
  { href: "/dashboard", label: "Stats", icon: LayoutDashboard },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      {/* Frosted glass bar */}
      <div className="border-t border-white/[0.06] bg-[#07070a]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-stretch">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex flex-1 flex-col items-center gap-1 py-3 transition-all duration-200 ${
                  active
                    ? "text-emerald-400"
                    : "text-zinc-600 active:text-zinc-400"
                }`}
              >
                {active && (
                  <div className="absolute -top-px left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
                )}
                <Icon size={20} strokeWidth={active ? 2 : 1.5} />
                <span className={`text-[9px] font-medium tracking-wide ${active ? "opacity-100" : "opacity-60"}`}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>
    </nav>
  );
}
