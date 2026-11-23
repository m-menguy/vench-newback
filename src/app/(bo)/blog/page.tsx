import type { Metadata } from "next";
import Link from "next/link";

import { BadgeEtat } from "@/components/blog/BadgeEtat";
import { BoutonConfirmation } from "@/components/blog/BoutonConfirmation";
import { IconeCorbeille, IconeDepublier, IconeDupliquer, IconeOeil, IconePublier } from "@/components/blog/icones";
import { Vignette } from "@/components/blog/Vignette";
import { Pagination } from "@/components/Pagination";
import { SelectAuto } from "@/components/SelectAuto";
import { EntetePage, IconeModifier, IconeRecherche, th, td } from "@/components/ui";
import { listerArticles, listerCategories, trisArticles, type TriArticles } from "@/lib/blog/donnees";
import { lienPublic } from "@/lib/blog/integration";
import { etatArticle, etatsArticle, formatDateHeure, maintenantParis, type EtatArticle } from "@/lib/blog/types";

import { basculerPublication, dupliquerArticle, supprimerArticleAction } from "./actions";
import { MessagesBlog } from "./Messages";

export const metadata: Metadata = { title: "Blog" };

const onglets: { etat?: EtatArticle; libelle: string }[] = [
  { libelle: "Tous" },
  { etat: "publie", libelle: "Publiés" },
  { etat: "programme", libelle: "Programmés" },
  { etat: "brouillon", libelle: "Brouillons" },
];

export default async function Articles({ searchParams }: PageProps<"/blog">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const etat = (typeof sp.etat === "string" && sp.etat in etatsArticle ? sp.etat : undefined) as EtatArticle | undefined;
  const categorie = typeof sp.categorie === "string" ? sp.categorie : "";
  const tri = (typeof sp.tri === "string" && sp.tri in trisArticles ? sp.tri : "publication-desc") as TriArticles;

  const [{ elements, total, page, pages, compteurs }, categories] = await Promise.all([
    listerArticles({ q, etat, categorie: categorie || undefined, tri, page: Number(sp.page) || 1 }),
    listerCategories(),
  ]);
  const maintenant = maintenantParis();
  const params = { q, etat, categorie, tri: tri === "publication-desc" ? undefined : tri };
  const url = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams(Object.entries({ ...params, ...p }).filter((e): e is [string, string] => !!e[1]));
    return s.size ? `/blog?${s}` : "/blog";
  };
  const retour = url({ page: page > 1 ? String(page) : undefined });

  return (
    <>
      <MessagesBlog ok={sp.ok} synchro={sp.synchro} />
      <EntetePage titre="Articles du blog">
        <Link href="/blog/nouveau" className="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nouvel article
        </Link>
      </EntetePage>

      <nav aria-label="Filtrer par état" className="mb-5 flex gap-6 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {onglets.map((o) => {
          const actif = o.etat === etat;
          return (
            <Link
              key={o.libelle}
              href={url({ etat: o.etat })}
              aria-current={actif ? "page" : undefined}
              className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-sm whitespace-nowrap transition-colors ${
                actif ? "border-brand font-semibold text-ink" : "border-transparent text-ink/60 hover:text-ink"
              }`}
            >
              {o.libelle}
              <span className={`rounded-full px-2 py-px text-xs tabular-nums ${actif ? "bg-brand-soft text-brand" : "bg-ink/5 text-ink/60"}`}>
                {compteurs[o.etat ?? "tous"]}
              </span>
            </Link>
          );
        })}
      </nav>

      <form className="mb-6 flex flex-wrap items-center gap-3" role="search">
        {etat && <input type="hidden" name="etat" value={etat} />}
        <div className="relative w-full max-w-sm">
          <input name="q" defaultValue={q} placeholder="Rechercher un article (titre, adresse, extrait)" aria-label="Rechercher" className="field pr-10" />
          <button type="submit" aria-label="Rechercher" className="absolute inset-y-0 right-0 grid w-10 place-items-center text-ink/50 hover:text-brand">
            <IconeRecherche />
          </button>
        </div>
        <SelectAuto name="categorie" defaultValue={categorie} aria-label="Catégorie" className="field w-auto">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.libelle}
            </option>
          ))}
        </SelectAuto>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="tri" className="text-sm text-muted">
            Trier par
          </label>
          <SelectAuto id="tri" name="tri" defaultValue={tri} className="field w-auto">
            {Object.entries(trisArticles).map(([cle, t]) => (
              <option key={cle} value={cle}>
                {t.libelle}
              </option>
            ))}
          </SelectAuto>
        </div>
      </form>

      {(q || categorie) && (
        <p className="mb-4 text-sm text-muted">
          {total} article{total > 1 ? "s" : ""} trouvé{total > 1 ? "s" : ""} ·{" "}
          <Link href={url({ q: undefined, categorie: undefined })} className="underline underline-offset-2 hover:text-ink">
            effacer la recherche
          </Link>
        </p>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface">
            <tr>
              <th className={th}>Article</th>
              <th className={th}>Catégorie</th>
              <th className={th}>État</th>
              <th className={th}>Publication</th>
              <th className={th}>Modifié le</th>
              <th className="w-px" />
            </tr>
          </thead>
          <tbody>
            {elements.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center text-muted">
                  {compteurs.tous === 0 ? (
                    <>
                      Aucun article pour l&apos;instant.{" "}
                      <Link href="/blog/nouveau" className="font-medium text-brand underline underline-offset-2">
                        Rédiger le premier
                      </Link>
                    </>
                  ) : (
                    "Aucun article ne correspond à ces critères."
                  )}
                </td>
              </tr>
            )}
            {elements.map((a) => {
              const e = etatArticle(a, maintenant);
              const cat = categories.find((c) => c.slug === a.categorie);
              return (
                <tr key={a.id} className="group border-t border-line hover:bg-surface/60">
                  <td className={`${td} min-w-80`}>
                    <div className="flex items-center gap-4">
                      <Vignette src={a.image} className="aspect-[16/10] w-20 shrink-0 rounded-lg" />
                      <div className="min-w-0">
                        <Link href={`/blog/${a.id}`} className="line-clamp-2 font-serif text-[15px] leading-snug font-semibold text-ink hover:text-brand">
                          {a.titre}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-2 truncate text-xs text-muted">
                          /blog/{a.slug}
                          {a.misEnAvant && <span className="rounded bg-brand-soft px-1.5 py-px font-medium text-brand">À la une</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} whitespace-nowrap text-ink/80`}>{cat?.libelleCourt ?? a.categorie}</td>
                  <td className={td}>
                    <BadgeEtat etat={e} />
                  </td>
                  <td className={`${td} whitespace-nowrap tabular-nums text-ink/80`}>{a.datePublication ? formatDateHeure(a.datePublication) : <span className="text-muted">—</span>}</td>
                  <td className={`${td} whitespace-nowrap tabular-nums text-muted`}>{new Date(a.modifieLe).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}</td>
                  <td className="pr-3">
                    <div className="flex items-center justify-end gap-0.5">
                      <Link href={`/blog/${a.id}`} title="Modifier" aria-label={`Modifier « ${a.titre} »`} className={action}>
                        <IconeModifier />
                      </Link>
                      {e === "publie" ? (
                        <a href={lienPublic(a.slug)} target="_blank" rel="noreferrer" title="Voir sur le site" aria-label="Voir sur le site" className={action}>
                          <IconeOeil />
                        </a>
                      ) : (
                        <span className="size-8" aria-hidden />
                      )}
                      <form action={basculerPublication}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="retour" value={retour} />
                        <BoutonConfirmation
                          message={a.statut === "brouillon" ? `Publier « ${a.titre} » ?` : `Retirer « ${a.titre} » du site ? L'article repassera en brouillon.`}
                          title={a.statut === "brouillon" ? "Publier" : "Dépublier"}
                          aria-label={a.statut === "brouillon" ? "Publier" : "Dépublier"}
                          className={action}
                        >
                          {a.statut === "brouillon" ? <IconePublier /> : <IconeDepublier />}
                        </BoutonConfirmation>
                      </form>
                      <form action={dupliquerArticle}>
                        <input type="hidden" name="id" value={a.id} />
                        <button type="submit" title="Dupliquer" aria-label="Dupliquer" className={action}>
                          <IconeDupliquer />
                        </button>
                      </form>
                      <form action={supprimerArticleAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <BoutonConfirmation
                          message={`Supprimer définitivement « ${a.titre} » ?${e === "publie" ? " Il disparaîtra du site." : ""}`}
                          title="Supprimer"
                          aria-label="Supprimer"
                          className={`${action} hover:!bg-red-50 hover:!text-red-600`}
                        >
                          <IconeCorbeille />
                        </BoutonConfirmation>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} chemin="/blog" params={params} />
    </>
  );
}

const action = "inline-grid size-8 place-items-center rounded-md text-ink/50 transition-colors hover:bg-brand-soft hover:text-brand";
