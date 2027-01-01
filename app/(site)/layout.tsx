import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { RefreshOnReturn } from "@/components/refresh-on-return";
import { leave } from "@/lib/actions/session";
import { requirePerson } from "@/lib/auth";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const person = await requirePerson();

  return (
    <div className="pb-16 sm:pb-0">
      <RefreshOnReturn />
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-1 sm:px-6">
          <Link
            href="/"
            className="flex min-h-11 items-center font-display text-2xl font-extrabold text-leaf"
          >
            Cbour
          </Link>
          <NavLinks />
          <details className="group relative">
            <summary className="flex min-h-11 list-none items-center font-semibold [&::-webkit-details-marker]:hidden">
              <span className="max-w-32 truncate">{person.name}</span>
              <span aria-hidden className="ml-1 text-muted group-open:rotate-180">
                ▾
              </span>
            </summary>
            <div className="absolute right-0 z-40 w-56 rounded-lg border border-line bg-surface p-1 shadow-lg">
              <Link
                href="/qui"
                className="flex min-h-11 items-center rounded-md px-3 hover:bg-paper"
              >
                Changer de prénom
              </Link>
              <form action={leave}>
                <button className="min-h-11 w-full rounded-md px-3 text-left hover:bg-paper">
                  Se déconnecter
                </button>
              </form>
            </div>
          </details>
        </div>
      </header>
      {children}
    </div>
  );
}
