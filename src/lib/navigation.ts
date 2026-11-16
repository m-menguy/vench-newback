import { typesVendeur } from "@/lib/types";

export type Lien = { href: string; label: string };

/** Site public (vench-newfront), pour le bouton « Retour au site ». À renseigner par environnement. */
export const urlSite = process.env.NEXT_PUBLIC_URL_SITE ?? "http://localhost:3000";

export const navigation: Lien[] = [
  { href: "/ventes", label: "Ventes" },
  { href: "/abonnes", label: "Abonnés" },
  { href: "/vendeurs", label: "Vendeurs" },
  { href: "/extraction", label: "Extraction données" },
  { href: "/anonymisation", label: "Anonymisation doc" },
];

export const sousMenuVentes: Lien[] = [
  { href: "/ventes/generer", label: "Générer une vente par IA" },
  { href: "/ventes/saisir", label: "Saisir une vente" },
  { href: "/ventes/rechercher", label: "Rechercher / modifier une vente" },
  { href: "/ventes/resultat", label: "Saisir un résultat" },
];

export const sousMenuVendeurs: Lien[] = typesVendeur.map((t) => ({ href: `/vendeurs/${t.slug}`, label: t.libelle }));
