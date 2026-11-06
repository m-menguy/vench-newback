import type { Metadata } from "next";

import { Champ, IconeRecherche } from "@/components/ui";
import { nomTribunal, vendeurParId, vendeursParIds, ventesDuJour } from "@/lib/donnees";

import { SaisieResultat } from "./SaisieResultat";

export const metadata: Metadata = { title: "Saisir un résultat" };

export default async function Resultat({ searchParams }: PageProps<"/ventes/resultat">) {
  const { date } = await searchParams;
  const jour = typeof date === "string" ? date : "";
  const ventes = jour ? await ventesDuJour(jour) : [];
  const vendeurs = await vendeursParIds(ventes.flatMap((v) => v.vendeurIds));
  const adjudicataires = await Promise.all(ventes.map((v) => (v.avocatAdjudicataireId ? vendeurParId(v.avocatAdjudicataireId) : null)));

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="section-title mb-4">
          <span className="mr-2 text-brand">1.</span>Recherche par date
        </h2>
        <form className="flex flex-wrap items-end gap-4">
          <Champ label="Date de vente" htmlFor="date">
            <input id="date" name="date" type="date" defaultValue={jour} required className="field" />
          </Champ>
          <button type="submit" className="btn-primary">
            <IconeRecherche />
            Rechercher les ventes
          </button>
        </form>
      </section>

      {jour && (
        <SaisieResultat
          key={jour}
          ventes={ventes.map((v, i) => ({
            id: v.id,
            lieu: `${nomTribunal(v.tribunalCode)} – ${v.lieuVente}`,
            bien: v.titre,
            adresse: `${v.adresse}, ${v.codePostal} ${v.ville}`,
            miseAPrix: v.miseAPrix,
            resultat: v.resultat,
            prixAdjudication: v.prixAdjudication,
            adjudicataire: adjudicataires[i]
              ? { id: adjudicataires[i].id, nom: adjudicataires[i].nom, type: adjudicataires[i].type, adresse: "", telephone: "" }
              : undefined,
            vendeur: vendeurs.filter((x) => v.vendeurIds.includes(x.id)).map((x) => x.nom).join(", "),
          }))}
        />
      )}
    </div>
  );
}
