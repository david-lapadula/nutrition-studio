"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, BookOpen, UtensilsCrossed, CalendarDays } from "lucide-react";

const tabs = [
  { label: "Search", href: "/", icon: Search },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Meals", href: "/meals", icon: UtensilsCrossed },
  { label: "Days", href: "/days", icon: CalendarDays },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-brand/8 bg-surface/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-lg justify-around px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {tabs.map(({ label, href, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={label}
              href={href}
              className={`flex min-w-16 flex-col items-center gap-1 rounded-xl py-1 transition-colors ${
                active ? "text-accent" : "text-muted hover:text-brand"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              <span className="text-[0.7rem] tracking-wide">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
