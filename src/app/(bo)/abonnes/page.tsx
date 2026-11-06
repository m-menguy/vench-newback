import type { Metadata } from "next";
import Link from "next/link";

import { Pagination } from "@/components/Pagination";
import { SelectAuto } from "@/components/SelectAuto";
import { EntetePage, IconeModifier, IconeRecherche, Message, th, td } from "@/components/ui";
import { listerAbonnes, trisAbonnes, type TriAbonnes } from "@/lib/donnees";
import { aujourdhui, formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Abonnés" };

export default async function Abonnes({ searchParams }: PageProps<"/abonnes">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  // Case « Abonnés actifs » cochée par défaut : `tous=1` la décoche
  const actifs = sp.tous !== "1";
  const tri = (typeof sp.tri === "string" && sp.tri in trisAbonnes ? sp.tri : "nom-asc") as TriAbonnes;
  const { elements, total, page, pages } = await listerAbonnes({ q, actifs, tri, page: Number(sp.page) || 1 });
  const jour = aujourdhui();

  return (
    <>
      {sp.ok && <Message>L&apos;abonné a été mis à jour.</Message>}
      <EntetePage titre={`${total.toLocaleString("fr-FR")} abonné${total > 1 ? "s" : ""}`} />

      <form className="mb-6 flex flex-wrap items-center gap-4" role="search">
        <div className="relative w-full max-w-sm">
          <input name="q" defaultValue={q} placeholder="Rechercher (nom, e-mail, ville…)" aria-label="Rechercher" className="field pr-10" />
          <button type="submit" aria-label="Rechercher" className="absolute inset-y-0 right-0 grid w-10 place-items-center text-ink/50 hover:text-brand">
            <IconeRecherche />
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="tous" value="1" defaultChecked={!actifs} className="size-4" />
          Inclure les abonnements expirés
        </label>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="tri" className="text-sm text-muted">
            Trier par
          </label>
          <SelectAuto id="tri" name="tri" defaultValue={tri} className="field w-auto">
            {Object.entries(trisAbonnes).map(([cle, t]) => (
              <option key={cle} value={cle}>
                {t.libelle}
              </option>
            ))}
          </SelectAuto>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface">
            <tr>
              <th className={th}>Civilité</th>
              <th className={th}>Nom</th>
              <th className={th}>Prénom</th>
              <th className={th}>CP</th>
              <th className={th}>Ville</th>
              <th className={th}>E-mail</th>
              <th className={th}>Téléphone</th>
              <th className={th}>Fin d&apos;abonnement</th>
              <th className="w-12" />
            </tr>
          </thead>
          <tbody>
            {elements.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-muted">
                  Aucun abonné ne correspond à cette recherche.
                </td>
              </tr>
            )}
            {elements.map((a) => (
              <tr key={a.id} className="border-t border-line hover:bg-surface">
                <td className={td}>{a.civilite}</td>
                <td className={`${td} font-medium`}>{a.nom}</td>
                <td className={td}>{a.prenom}</td>
                <td className={td}>{a.codePostal}</td>
                <td className={td}>{a.ville}</td>
                <td className={td}>
                  <a href={`mailto:${a.email}`} className="hover:text-brand">
                    {a.email}
                  </a>
                </td>
                <td className={`${td} whitespace-nowrap`}>{a.telephone}</td>
                <td className={td}>
                  <span className={a.finAbonnement < jour ? "text-red-600" : ""}>{formatDate(a.finAbonnement)}</span>
                </td>
                <td className="pr-4 text-right">
                  <Link href={`/abonnes/${a.id}`} aria-label={`Modifier ${a.prenom} ${a.nom}`} className="inline-grid size-8 place-items-center rounded-md text-ink/50 hover:bg-brand-soft hover:text-brand">
                    <IconeModifier />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} chemin="/abonnes" params={{ q, tous: actifs ? undefined : "1", tri: tri === "nom-asc" ? undefined : tri }} />
    </>
  );
}
