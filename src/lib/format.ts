const prix = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export const formatPrix = (montant?: number) => (montant === undefined ? "" : prix.format(montant));

/** "2026-11-19" -> "19/11/2026" (sans passer par Date pour éviter les décalages de fuseau). */
export function formatDate(iso?: string) {
  if (!iso) return "";
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

/** Date du jour à Paris, AAAA-MM-JJ */
export function aujourdhui() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
}

/** Comparaison insensible aux accents et à la casse */
export const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

export const contient = (texte: string | undefined, recherche: string) =>
  !recherche || normaliser(texte ?? "").includes(normaliser(recherche));
