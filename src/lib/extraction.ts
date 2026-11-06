import { departements, departementsParRegion } from "@/data/referentiel";
import { formatDate } from "@/lib/format";
import type { Vendeur, Vente } from "@/lib/types";

type Contexte = { vendeurs: Vendeur[]; tribunal: (code: string) => string };

const departementDe = (cp: string) => (cp.startsWith("97") ? cp.slice(0, 3) : cp.slice(0, 2));

/** Colonnes disponibles pour l'export des ventes (clé d'URL -> libellé et valeur) */
export const colonnesVentes: Record<string, { libelle: string; valeur: (v: Vente, c: Contexte) => string | number | undefined }> = {
  dateVente: { libelle: "Date de vente", valeur: (v) => formatDate(v.dateVente) },
  codePostal: { libelle: "Code postal", valeur: (v) => v.codePostal },
  categorie: { libelle: "Catégorie du bien", valeur: (v) => v.typeBien },
  partenaire: {
    libelle: "Partenaire de la vente",
    valeur: (v, c) => c.vendeurs.filter((x) => v.vendeurIds.includes(x.id)).map((x) => x.nom).join(" / "),
  },
  resultat: { libelle: "Résultat", valeur: (v) => v.resultat },
  tribunal: { libelle: "Tribunal judiciaire", valeur: (v, c) => c.tribunal(v.tribunalCode) },
  chambre: { libelle: "Chambre", valeur: (v) => v.lieuVente },
  couplage: { libelle: "Couplage", valeur: (v) => v.journal },
  miseAPrix: { libelle: "Mise à prix", valeur: (v) => v.miseAPrix },
  adresse: { libelle: "Adresse", valeur: (v) => `${v.adresse}, ${v.codePostal} ${v.ville}` },
  departement: {
    libelle: "Département",
    valeur: (v) => departements.find((d) => d.code === departementDe(v.codePostal))?.nom,
  },
  typeVente: { libelle: "Type de vente", valeur: () => "Vente aux enchères publiques" },
  surface: { libelle: "Surface", valeur: (v) => v.surface },
  fraisPrealables: { libelle: "Frais préalables", valeur: () => undefined },
  tarifAnnonce: { libelle: "Tarif annonce", valeur: () => undefined },
  region: {
    libelle: "Région",
    valeur: (v) => departementsParRegion.find((r) => r.departements.some((d) => d.code === departementDe(v.codePostal)))?.region,
  },
};

/** CSV compatible Excel (séparateur « ; », BOM UTF-8) */
export function csv(entetes: string[], lignes: (string | number | undefined)[][]) {
  const cellule = (x: string | number | undefined) => {
    const s = x === undefined ? "" : String(x);
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [entetes, ...lignes].map((l) => l.map(cellule).join(";")).join("\r\n");
}

export function reponseCsv(contenu: string, nom: string) {
  return new Response(contenu, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nom}"`,
      "Cache-Control": "no-store",
    },
  });
}
