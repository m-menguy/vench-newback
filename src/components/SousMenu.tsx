"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Lien } from "@/lib/navigation";

/** Onglets de second niveau (Ventes, Vendeurs) */
export function SousMenu({ liens }: { liens: Lien[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Sous-menu" className="mb-8 overflow-x-auto border-b border-line">
      <ul className="flex gap-1">
        {liens.map((l) => {
          const actif = pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={actif ? "page" : undefined}
                className={`-mb-px block border-b-2 px-4 py-3 text-sm whitespace-nowrap transition-colors ${
                  actif ? "border-brand font-medium text-brand" : "border-transparent text-ink/70 hover:text-ink"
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
