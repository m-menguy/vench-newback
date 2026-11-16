"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Lien } from "@/lib/navigation";

/** Onglets de second niveau (Ventes, Vendeurs), en pastilles comme sur le site public */
export function SousMenu({ liens }: { liens: Lien[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Sous-menu" className="mb-8">
      <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {liens.map((l) => {
          const actif = pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <li key={l.href} className="shrink-0">
              <Link
                href={l.href}
                aria-current={actif ? "page" : undefined}
                className={`block rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  actif ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/75 hover:border-ink/40 hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
