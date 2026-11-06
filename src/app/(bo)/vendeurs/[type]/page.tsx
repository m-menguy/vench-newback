import type { Metadata } from "next";
import Link from "next/link";

import { Pagination } from "@/components/Pagination";
import { EntetePage, IconeModifier, IconeRecherche, Message, th, td } from "@/components/ui";
import { listerVendeurs } from "@/lib/donnees";
import { typesVendeur } from "@/lib/types";
import { categorie } from "@/lib/vendeurs";

export function generateStaticParams() {
  return typesVendeur.map((t) => ({ type: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/vendeurs/[type]">): Promise<Metadata> {
  return { title: categorie((await params).type).libelle };
}

export default async function ListeVendeurs({ params, searchParams }: PageProps<"/vendeurs/[type]">) {
  const cat = categorie((await params).type);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const temporaires = sp.temporaires === "1";
  const { elements, total, page, pages } = await listerVendeurs({ type: cat.type, q, temporaires, page: Number(sp.page) || 1 });
  const chemin = `/vendeurs/${cat.slug}`;

  return (
    <>
      {sp.ok && <Message>La fiche a été enregistrée.</Message>}
      <EntetePage titre={`${total.toLocaleString("fr-FR")} ${total > 1 ? cat.libelle.toLowerCase() : cat.singulier}`}>
        <Link href={`${chemin}/transfert`} className="btn-ghost">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
          </svg>
          Transfert
        </Link>
        <Link href={`${chemin}/nouveau`} className="btn-primary">
          + {cat.singulier.charAt(0).toUpperCase() + cat.singulier.slice(1)}
        </Link>
      </EntetePage>

      <form className="mb-6 flex flex-wrap items-center gap-4" role="search">
        <div className="relative w-full max-w-sm">
          <input name="q" defaultValue={q} placeholder="Rechercher (nom, ville, CP, n°)…" aria-label="Rechercher" className="field pr-10" />
          <button type="submit" aria-label="Rechercher" className="absolute inset-y-0 right-0 grid w-10 place-items-center text-ink/50 hover:text-brand">
            <IconeRecherche />
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="temporaires" value="1" defaultChecked={temporaires} className="size-4" />
          Temporaires uniquement
        </label>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface">
            <tr>
              <th className={`${th} w-20`}>N°</th>
              <th className={th}>Nom</th>
              <th className={th}>CP</th>
              <th className={th}>Ville</th>
              <th className={th}>Téléphone</th>
              <th className={th}>Statut</th>
              <th className="w-12" />
            </tr>
          </thead>
          <tbody>
            {elements.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  Aucune fiche ne correspond à cette recherche.
                </td>
              </tr>
            )}
            {elements.map((v) => (
              <tr key={v.id} className="border-t border-line hover:bg-surface">
                <td className={`${td} text-ink/60`}>{v.id}</td>
                <td className={`${td} font-medium`}>{v.nom}</td>
                <td className={td}>{v.codePostal}</td>
                <td className={td}>{v.ville}</td>
                <td className={`${td} whitespace-nowrap`}>{v.telephone}</td>
                <td className={td}>
                  {v.temporaire && <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-dark">Temporaire</span>}
                </td>
                <td className="pr-4 text-right">
                  <Link href={`${chemin}/${v.id}`} aria-label={`Modifier ${v.nom}`} className="inline-grid size-8 place-items-center rounded-md text-ink/50 hover:bg-brand-soft hover:text-brand">
                    <IconeModifier />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} chemin={chemin} params={{ q, temporaires: temporaires ? "1" : undefined }} />
    </>
  );
}
