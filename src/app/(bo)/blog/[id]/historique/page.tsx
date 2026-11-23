import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BadgeEtat } from "@/components/blog/BadgeEtat";
import { BoutonConfirmation } from "@/components/blog/BoutonConfirmation";
import { svg } from "@/components/blog/icones";
import { articleParId, listerCategories, revisionsArticle } from "@/lib/blog/donnees";
import { compterMots, etatArticle, type Article } from "@/lib/blog/types";

import { restaurerRevision } from "../../actions";

export const metadata: Metadata = { title: "Historique des versions" };

const quand = (iso: string) => new Date(iso).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });

/** Champs qui diffèrent entre deux versions */
function differences(a: Article, b: Article) {
  const libelles: [keyof Article, string][] = [
    ["titre", "titre"],
    ["slug", "adresse"],
    ["contenuHtml", "contenu"],
    ["extrait", "extrait"],
    ["categorie", "catégorie"],
    ["statut", "état"],
    ["datePublication", "date"],
    ["image", "couverture"],
    ["description", "SEO"],
    ["titreSeo", "SEO"],
  ];
  return [...new Set(libelles.filter(([k]) => a[k] !== b[k]).map(([, l]) => l))];
}

export default async function Historique({ params, searchParams }: PageProps<"/blog/[id]/historique">) {
  const { id } = await params;
  const { v } = await searchParams;
  const [article, revisions, categories] = await Promise.all([articleParId(id), revisionsArticle(id), listerCategories()]);
  if (!article) notFound();

  const choisie = revisions.find((r) => r.id === v) ?? revisions[0];
  const libelleCat = (slug: string) => categories.find((c) => c.slug === slug)?.libelle ?? slug;

  return (
    <>
      <Link href={`/blog/${id}`} className="btn-ghost -ml-3 mb-3 px-2 text-sm">
        <svg {...svg} width={16} height={16}>
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Retour à l&apos;article
      </Link>
      <h1 className="page-title mb-1">Historique des versions</h1>
      <p className="mb-8 text-sm text-muted">
        « {article.titre} » · les {revisions.length > 1 ? `${revisions.length} dernières versions` : "versions précédentes"} sont conservées (20 au plus).
      </p>

      {revisions.length === 0 ? (
        <p className="card px-6 py-12 text-center text-sm text-muted">Aucune version antérieure : l&apos;article n&apos;a pas encore été modifié.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <ol className="card divide-y divide-line self-start overflow-hidden">
            <li className="bg-surface/70 px-4 py-3 text-sm">
              <p className="font-semibold">Version actuelle</p>
              <p className="text-xs text-muted">{quand(article.modifieLe)}</p>
            </li>
            {revisions.map((r, i) => {
              const suivante = i === 0 ? article : revisions[i - 1].article;
              const diff = differences(r.article, suivante);
              const actif = r.id === choisie?.id;
              return (
                <li key={r.id}>
                  <Link
                    href={`/blog/${id}/historique?v=${r.id}`}
                    aria-current={actif ? "true" : undefined}
                    className={`block px-4 py-3 text-sm transition-colors ${actif ? "bg-brand-soft" : "hover:bg-surface"}`}
                  >
                    <p className={actif ? "font-semibold text-ink" : "font-medium"}>{quand(r.enregistreeLe)}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Remplacée par {r.par}
                      {diff.length > 0 && ` · ${diff.join(", ")} modifié${diff.length > 1 ? "s" : ""}`}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ol>

          {choisie && (
            <article className="card min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <BadgeEtat etat={etatArticle(choisie.article)} />
                  <span className="text-muted">
                    {libelleCat(choisie.article.categorie)} · {compterMots(choisie.article.contenuHtml).toLocaleString("fr-FR")} mots · /blog/{choisie.article.slug}
                  </span>
                </div>
                <form action={restaurerRevision}>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="revision" value={choisie.id} />
                  <BoutonConfirmation
                    message="Restaurer cette version ? La version actuelle sera conservée dans l'historique."
                    className="btn-outline py-2"
                  >
                    Restaurer cette version
                  </BoutonConfirmation>
                </form>
              </div>
              <div className="px-6 py-8 sm:px-10">
                <h2 className="mb-6 font-serif text-3xl leading-tight font-semibold">{choisie.article.titre}</h2>
                {choisie.article.extrait && <p className="mb-8 border-l-2 border-brand pl-4 text-ink/70 italic">{choisie.article.extrait}</p>}
                <div className="prose-article" dangerouslySetInnerHTML={{ __html: choisie.article.contenuHtml }} />
              </div>
            </article>
          )}
        </div>
      )}
    </>
  );
}
