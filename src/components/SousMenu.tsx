"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Lien } from "@/lib/navigation";

/** Onglets de second niveau (Ventes, Vendeurs), en pastilles comme sur le site public */
export function SousMenu({ liens }: { liens: Lien[] }) {
  const pathname = usePathname();
  // Lien actif : le plus spécifique qui correspond (« /blog/categories » plutôt que « /blog »)
  const actif = liens
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Sous-menu" className="mb-8">
      <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {liens.map((l) => {
          const estActif = l.href === actif;
          return (
            <li key={l.href} className="shrink-0">
              <Link
                href={l.href}
                aria-current={estActif ? "page" : undefined}
                className={`block rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  estActif ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/75 hover:border-ink/40 hover:text-ink"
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
