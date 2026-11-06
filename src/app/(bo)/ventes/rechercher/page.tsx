import type { Metadata } from "next";
import Link from "next/link";

import { journaux } from "@/data/demo";
import { tribunaux } from "@/data/referentiel";
import { Champ, IconeRecherche, Message } from "@/components/ui";
import { nomTribunal, rechercherVentes, vendeursParIds, type FiltresVentes } from "@/lib/donnees";

import { TableauVentes } from "./TableauVentes";

export const metadata: Metadata = { title: "Rechercher une vente" };

const cles = ["date", "tribunal", "codePostal", "ville", "id", "journal", "avocat", "saisiPar", "dateSaisie"] as const;

export default async function Rechercher({ searchParams }: PageProps<"/ventes/rechercher">) {
  const sp = await searchParams;
  const filtres: FiltresVentes = Object.fromEntries(
    cles.map((c) => [c, typeof sp[c] === "string" ? sp[c] : undefined]),
  );
  const ventes = await rechercherVentes(filtres);
  const vendeurs = await vendeursParIds(ventes.flatMap((v) => v.vendeurIds));

  return (
    <>
      {sp.ok === "creee" && <Message>La vente a été enregistrée.</Message>}
      {sp.ok === "modifiee" && <Message>La vente a été modifiée.</Message>}

      <form className="card p-6" role="search">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Champ label="Date de la vente" htmlFor="date">
            <input id="date" name="date" type="date" defaultValue={filtres.date} className="field" />
          </Champ>
          <Champ label="Tribunal" htmlFor="tribunal" className="lg:col-span-2">
            <select id="tribunal" name="tribunal" defaultValue={filtres.tribunal ?? ""} className="field">
              <option value="">Tous les tribunaux</option>
              {tribunaux.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.nom}
                </option>
              ))}
            </select>
          </Champ>
          <Champ label="N° de la vente (Vench)" htmlFor="id">
            <input id="id" name="id" inputMode="numeric" defaultValue={filtres.id} className="field" />
          </Champ>
          <Champ label="Code postal du bien" htmlFor="codePostal">
            <input id="codePostal" name="codePostal" inputMode="numeric" maxLength={5} defaultValue={filtres.codePostal} className="field" />
          </Champ>
          <Champ label="Ville du bien" htmlFor="ville">
            <input id="ville" name="ville" defaultValue={filtres.ville} className="field" />
          </Champ>
          <Champ label="Journal" htmlFor="journal">
            <select id="journal" name="journal" defaultValue={filtres.journal ?? ""} className="field">
              <option value="">Tous les journaux</option>
              {journaux.map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </Champ>
          <Champ label="Nom de l'avocat" htmlFor="avocat">
            <input id="avocat" name="avocat" defaultValue={filtres.avocat} className="field" />
          </Champ>
          <Champ label="Saisi par" htmlFor="saisiPar">
            <input id="saisiPar" name="saisiPar" defaultValue={filtres.saisiPar} className="field" />
          </Champ>
          <Champ label="Date de saisie" htmlFor="dateSaisie">
            <input id="dateSaisie" name="dateSaisie" type="date" defaultValue={filtres.dateSaisie} className="field" />
          </Champ>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Link href="/ventes/rechercher" className="btn-ghost">
            Réinitialiser
          </Link>
          <button type="submit" className="btn-primary min-w-40">
            <IconeRecherche />
            Rechercher
          </button>
        </div>
      </form>

      <TableauVentes
        ventes={ventes.map((v) => ({
          id: v.id,
          titre: v.titre,
          dateVente: v.dateVente,
          tribunal: nomTribunal(v.tribunalCode),
          ville: `${v.ville} (${v.codePostal})`,
          miseAPrix: v.miseAPrix,
          avocat: vendeurs.filter((x) => v.vendeurIds.includes(x.id)).map((x) => x.nom).join(", "),
          documents: v.documents,
          justificatif: v.justificatif,
        }))}
      />
    </>
  );
}
