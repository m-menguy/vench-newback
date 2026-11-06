import type { Metadata } from "next";

import { journaux } from "@/data/demo";
import { tribunaux, typesDeBien } from "@/data/referentiel";
import { venteParId, vendeursParIds } from "@/lib/donnees";

import { SaisieVente } from "./SaisieVente";

export const metadata: Metadata = { title: "Saisir une vente" };

export default async function Saisir({ searchParams }: PageProps<"/ventes/saisir">) {
  const { id, ia } = await searchParams;
  const vente = typeof id === "string" ? await venteParId(Number(id)) : null;
  const vendeurs = vente ? await vendeursParIds(vente.vendeurIds) : [];

  return (
    <SaisieVente
      key={vente?.id ?? "nouvelle"}
      vente={vente}
      vendeursInitiaux={vendeurs.map((v) => ({
        id: v.id,
        type: v.type,
        nom: v.nom,
        adresse: `${v.adresse} ${v.codePostal} ${v.ville}`,
        telephone: v.telephone ?? "",
      }))}
      parIA={ia === "1"}
      tribunaux={tribunaux.map((t) => ({ code: t.code, nom: t.nom }))}
      typesDeBien={[...typesDeBien]}
      journaux={journaux}
    />
  );
}
