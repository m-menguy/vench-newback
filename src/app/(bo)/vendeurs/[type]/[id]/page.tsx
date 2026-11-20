import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { IconeModifier, Message, th, td } from "@/components/ui";
import { nomTribunal, vendeurParId, ventesDuVendeur } from "@/lib/donnees";
import { aujourdhui, formatDate, formatPrix } from "@/lib/format";
import { categorie } from "@/lib/vendeurs";

import { LogoVendeur } from "../LogoVendeur";

export const metadata: Metadata = { title: "Fiche vendeur" };

export default async function Fiche({ params, searchParams }: PageProps<"/vendeurs/[type]/[id]">) {
  const { type, id } = await params;
  const { ok } = await searchParams;
  const cat = categorie(type);
  const vendeur = await vendeurParId(Number(id));
  if (!vendeur || vendeur.type !== cat.type) notFound();
  const ventes = await ventesDuVendeur(vendeur.id);
  const jour = aujourdhui();
  const contact = [vendeur.titre, vendeur.prenom, vendeur.nomFamille].filter(Boolean).join(" ");

  return (
    <>
      {ok && <Message>La fiche a été enregistrée.</Message>}
      <div className="mb-6 border-b border-line pb-6">
        <Link href={`/vendeurs/${cat.slug}`} className="btn-ghost -ml-3">
          ← Retour à la liste
        </Link>
      </div>

      <article className="card relative mb-8 overflow-hidden">
        <span className="absolute inset-y-0 left-0 w-1.5 bg-brand" aria-hidden />
        <div className="flex flex-col gap-6 p-6 pl-8 lg:flex-row lg:items-center">
          <LogoVendeur />

          <div className="grid flex-1 gap-6 text-sm sm:grid-cols-3">
            <div className="min-w-0">
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-brand uppercase">{cat.singulier}</p>
              <h1 className="text-lg leading-tight font-bold text-ink">{contact || vendeur.nom}</h1>
              {vendeur.qualite && <p className="mt-0.5 text-muted">{vendeur.qualite}</p>}
              <p className="mt-2 text-xs text-muted">Fiche n° {vendeur.id}</p>
              {vendeur.temporaire && (
                <span className="mt-2 inline-block rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-dark">Temporaire</span>
              )}
            </div>

            <div className="min-w-0 sm:border-l sm:border-line sm:pl-6">
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-brand uppercase">Cabinet</p>
              {vendeur.cabinet && <p className="font-semibold text-ink">{vendeur.cabinet}</p>}
              <p className="text-ink/80">
                {vendeur.adresse}
                <br />
                {vendeur.codePostal} {vendeur.ville}
              </p>
              {vendeur.tribunalCode && <p className="mt-1 text-muted">TJ de {nomTribunal(vendeur.tribunalCode)}</p>}
            </div>

            <div className="min-w-0 sm:border-l sm:border-line sm:pl-6">
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-brand uppercase">Contact</p>
              {vendeur.telephone && (
                <a href={`tel:${vendeur.telephone}`} className="block text-ink/80 hover:text-brand">
                  {vendeur.telephone}
                </a>
              )}
              {vendeur.fax && <p className="text-muted">Fax : {vendeur.fax}</p>}
              {vendeur.email && (
                <a href={`mailto:${vendeur.email}`} className="block break-all text-ink/80 hover:text-brand">
                  {vendeur.email}
                </a>
              )}
              {!vendeur.telephone && !vendeur.email && <p className="text-muted">Non renseigné</p>}
            </div>
          </div>

          <Link href={`/vendeurs/${cat.slug}/${vendeur.id}/modifier`} className="btn-outline shrink-0 self-start lg:self-center">
            <IconeModifier />
            Modifier la fiche
          </Link>
        </div>
      </article>

      <section>
        <h2 className="section-title mb-3">
          Liste des ventes {ventes.length > 0 && <span className="font-normal text-muted">({ventes.length})</span>}
        </h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface">
              <tr>
                <th className={th}>Statut</th>
                <th className={th}>Visible</th>
                <th className={th}>Réf.</th>
                <th className={th}>Audience le</th>
                <th className={`${th} text-right`}>Mise à prix</th>
                <th className={th}>Adresse</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {ventes.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    Aucune vente rattachée à cette fiche.
                  </td>
                </tr>
              )}
              {ventes.map((v) => {
                const passee = v.dateVente < jour;
                return (
                  <tr key={v.id} className="border-t border-line hover:bg-surface">
                    <td className={td}>
                      <span className={`rounded-md px-2 py-1 text-xs font-medium ${passee ? "bg-ink/5 text-ink/70" : "bg-brand-soft text-brand-dark"}`}>
                        {passee ? "Passée" : "À venir"}
                      </span>
                    </td>
                    <td className={td}>{v.visible ? "Oui" : "Non"}</td>
                    <td className={td}>{v.id}</td>
                    <td className={`${td} whitespace-nowrap`}>{formatDate(v.dateVente)}</td>
                    <td className={`${td} text-right whitespace-nowrap`}>{formatPrix(v.miseAPrix)}</td>
                    <td className={td}>
                      {v.adresse}
                      <br />
                      {v.codePostal} {v.ville.toUpperCase()}
                    </td>
                    <td className="pr-4 text-right">
                      <Link
                        href={`/ventes/saisir?id=${v.id}`}
                        aria-label={`Modifier la vente n° ${v.id}`}
                        className="inline-grid size-8 place-items-center rounded-md text-ink/50 hover:bg-brand-soft hover:text-brand"
                      >
                        <IconeModifier />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
