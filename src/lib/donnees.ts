import "server-only";

import { abonnes, vendeurs, ventes } from "@/data/demo";
import { tribunaux } from "@/data/referentiel";
import { aujourdhui, contient } from "@/lib/format";
import type { Abonne, TypeVendeur, Vendeur, Vente } from "@/lib/types";

// Couche d'accès aux données : point unique à remplacer par l'API / la base.
// Toutes les fonctions sont asynchrones pour que le branchement ne change pas les appelants.

export const PAR_PAGE = 10;

export type Page<T> = { elements: T[]; total: number; page: number; pages: number };

function paginer<T>(liste: T[], page: number, parPage = PAR_PAGE): Page<T> {
  const pages = Math.max(1, Math.ceil(liste.length / parPage));
  const p = Math.min(Math.max(1, page), pages);
  return { elements: liste.slice((p - 1) * parPage, p * parPage), total: liste.length, page: p, pages };
}

// ---------------------------------------------------------------- Ventes

export type FiltresVentes = {
  date?: string;
  tribunal?: string;
  codePostal?: string;
  ville?: string;
  id?: string;
  journal?: string;
  avocat?: string;
  saisiPar?: string;
  dateSaisie?: string;
};

export async function rechercherVentes(f: FiltresVentes): Promise<Vente[]> {
  return ventes.filter(
    (v) =>
      (!f.date || v.dateVente === f.date) &&
      (!f.tribunal || v.tribunalCode === f.tribunal) &&
      (!f.codePostal || v.codePostal.startsWith(f.codePostal)) &&
      contient(v.ville, f.ville ?? "") &&
      (!f.id || String(v.id) === f.id.trim()) &&
      (!f.journal || v.journal === f.journal) &&
      (!f.avocat || v.vendeurIds.some((id) => contient(vendeurs.find((x) => x.id === id)?.nom, f.avocat ?? ""))) &&
      contient(v.saisiPar, f.saisiPar ?? "") &&
      (!f.dateSaisie || v.dateSaisie === f.dateSaisie),
  );
}

export async function venteParId(id: number) {
  return ventes.find((v) => v.id === id) ?? null;
}

export async function ventesDuJour(date: string) {
  return ventes.filter((v) => v.dateVente === date);
}

/** Ventes extraites pour l'export CSV (dates incluses) */
export async function ventesEntre(du?: string, au?: string) {
  return ventes.filter((v) => (!du || v.dateVente >= du) && (!au || v.dateVente <= au));
}

export const nomTribunal = (code: string) => tribunaux.find((t) => t.code === code)?.nom ?? code;

// ---------------------------------------------------------------- Abonnés

export const trisAbonnes = {
  "nom-asc": { libelle: "Nom de l'abonné (croissant)", cle: "nom", sens: 1 },
  "nom-desc": { libelle: "Nom de l'abonné (décroissant)", cle: "nom", sens: -1 },
  "fin-asc": { libelle: "Fin d'abonnement (la plus proche)", cle: "finAbonnement", sens: 1 },
  "fin-desc": { libelle: "Fin d'abonnement (la plus lointaine)", cle: "finAbonnement", sens: -1 },
  "inscription-desc": { libelle: "Date d'inscription (récente)", cle: "inscritLe", sens: -1 },
} as const;
export type TriAbonnes = keyof typeof trisAbonnes;

export async function listerAbonnes({
  q = "",
  actifs = false,
  tri = "nom-asc",
  page = 1,
}: {
  q?: string;
  actifs?: boolean;
  tri?: TriAbonnes;
  page?: number;
}): Promise<Page<Abonne>> {
  const jour = aujourdhui();
  const { cle, sens } = trisAbonnes[tri] ?? trisAbonnes["nom-asc"];
  const liste = abonnes
    .filter((a) => !actifs || a.finAbonnement >= jour)
    .filter((a) => !q || [a.nom, a.prenom, a.email, a.ville, a.codePostal, a.telephone].some((c) => contient(c, q)))
    .sort((a, b) => sens * a[cle].localeCompare(b[cle], "fr") || a.prenom.localeCompare(b.prenom, "fr"));
  return paginer(liste, page);
}

export async function abonneParId(id: number) {
  return abonnes.find((a) => a.id === id) ?? null;
}

export async function abonnesInscritsEntre(du?: string, au?: string) {
  return abonnes.filter((a) => (!du || a.inscritLe >= du) && (!au || a.inscritLe <= au));
}

// ---------------------------------------------------------------- Vendeurs

export async function listerVendeurs({
  type,
  q = "",
  temporaires = false,
  page = 1,
}: {
  type: TypeVendeur;
  q?: string;
  temporaires?: boolean;
  page?: number;
}): Promise<Page<Vendeur>> {
  const liste = vendeurs
    .filter((v) => v.type === type && (!temporaires || v.temporaire))
    .filter((v) => !q || [v.nom, v.ville, v.codePostal, String(v.id)].some((c) => contient(c, q)));
  return paginer(liste, page);
}

export async function vendeurParId(id: number) {
  return vendeurs.find((v) => v.id === id) ?? null;
}

export async function vendeursParIds(ids: number[]) {
  return vendeurs.filter((v) => ids.includes(v.id));
}

export async function rechercherVendeurs({ type, nom = "", telephone = "" }: { type: TypeVendeur; nom?: string; telephone?: string }) {
  const tel = telephone.replace(/\D/g, "");
  return vendeurs
    .filter((v) => v.type === type)
    .filter((v) => contient(v.nom, nom) && (!tel || (v.telephone ?? "").includes(tel)))
    .slice(0, 20);
}

/** Ventes rattachées à un vendeur, les plus récentes d'abord */
export async function ventesDuVendeur(id: number) {
  return ventes.filter((v) => v.vendeurIds.includes(id)).sort((a, b) => b.dateVente.localeCompare(a.dateVente));
}
