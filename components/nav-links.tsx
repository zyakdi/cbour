"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/maison", label: "Maison" },
  { href: "/taches", label: "To-Do" },
  { href: "/journal", label: "Journal" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:static sm:flex sm:gap-1 sm:border-0 sm:bg-transparent sm:pb-0"
    >
      {LINKS.map(({ href, label }) => {
        const active =
          href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-14 items-center justify-center border-t-2 border-transparent px-3 font-semibold text-muted hover:text-ink aria-[current=page]:border-leaf aria-[current=page]:text-leaf sm:min-h-11 sm:border-t-0 sm:border-b-2"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
