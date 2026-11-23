import type { Metadata } from "next";
import Link from "next/link";

import { svg } from "@/components/blog/icones";
import { EntetePage } from "@/components/ui";
import { categoriesAvecCompteurs } from "@/lib/blog/donnees";

import { deplacerCategorie } from "../actions";
import { FormulaireCategorie, SuppressionCategorie } from "./FormulaireCategorie";

export const metadata: Metadata = { title: "Catégories du blog" };

export default async function Categories() {
  const categories = await categoriesAvecCompteurs();
  return (
    <>
      <EntetePage titre="Catégories" />
      <p className="-mt-3 mb-8 max-w-2xl text-sm text-muted">
        L&apos;ordre ci-dessous est celui des filtres de la page Blog du site. Le libellé court s&apos;affiche sur les cartes d&apos;articles.
      </p>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ul className="space-y-3">
          {categories.map((c, i) => (
            <li key={c.slug} className="card">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg font-semibold">{c.libelle}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Étiquette « {c.libelleCourt} » · /blog?categorie={c.slug} ·{" "}
                      <Link href={`/blog?categorie=${c.slug}`} className="underline underline-offset-2 hover:text-ink">
                        {c.articles} article{c.articles > 1 ? "s" : ""}
                      </Link>
                    </p>
                  </div>
                  <span className="text-xs font-medium text-brand group-open:hidden">Modifier</span>
                  <span className="hidden text-xs font-medium text-muted group-open:inline">Fermer</span>
                </summary>
                <div className="border-t border-line px-5 py-5">
                  <FormulaireCategorie categorie={c} />
                  <SuppressionCategorie slug={c.slug} articles={c.articles} />
                </div>
              </details>
              <div className="flex gap-1 border-t border-line/60 px-3 py-1.5">
                {(
                  [
                    ["haut", i === 0, "M18 15l-6-6-6 6", "Monter"],
                    ["bas", i === categories.length - 1, "M6 9l6 6 6-6", "Descendre"],
                  ] as const
                ).map(([sens, off, d, l]) => (
                  <form key={sens} action={deplacerCategorie}>
                    <input type="hidden" name="slug" value={c.slug} />
                    <input type="hidden" name="sens" value={sens} />
                    <button type="submit" disabled={off} className="flex items-center gap-1 rounded px-2 py-1 text-xs text-ink/60 hover:bg-ink/5 hover:text-ink disabled:opacity-30">
                      <svg {...svg} width={14} height={14}>
                        <path d={d} />
                      </svg>
                      {l}
                    </button>
                  </form>
                ))}
              </div>
            </li>
          ))}
        </ul>

        <section className="card self-start p-6">
          <h2 className="section-title mb-4">Nouvelle catégorie</h2>
          <FormulaireCategorie />
        </section>
      </div>
    </>
  );
}
