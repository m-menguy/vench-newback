// Modèle du CMS du blog (partagé entre le serveur et les composants clients : aucun import serveur ici).

/** « publie » avec une date future = article programmé (calculé, voir `etatArticle`). */
export type StatutArticle = "brouillon" | "publie";

/** État affiché : dérivé du statut et de la date de publication. */
export type EtatArticle = "brouillon" | "programme" | "publie";

export type Article = {
  id: string;
  slug: string;
  titre: string;
  /** Slug de la catégorie */
  categorie: string;
  statut: StatutArticle;
  /** Date et heure de publication, heure de Paris, « AAAA-MM-JJTHH:MM ». Vide : brouillon sans date prévue. */
  datePublication: string;
  /** Horodatages ISO (UTC) */
  creeLe: string;
  modifieLe: string;
  auteur: string;
  /** Chapô affiché sur les cartes du blog */
  extrait: string;
  /** Meta description (moteurs de recherche) */
  description: string;
  /** Titre pour les moteurs de recherche, s'il diffère du titre affiché */
  titreSeo: string;
  /** Chemin de l'image de couverture (« /img/blog/… » sur le site ou « /medias/… » dans la médiathèque) */
  image: string;
  imageAlt: string;
  contenuHtml: string;
  /** URL sur l'ancien site, pour la redirection 301 */
  ancienneUrl: string;
  /** Mis en avant en tête du blog */
  misEnAvant: boolean;
  /** Exclu des moteurs de recherche */
  noindex: boolean;
};

export type Categorie = {
  slug: string;
  libelle: string;
  /** Libellé court des étiquettes (cartes d'articles) */
  libelleCourt: string;
  description: string;
};

export type Media = {
  /** Nom du fichier dans la médiathèque, sert d'identifiant */
  fichier: string;
  nomOriginal: string;
  type: string;
  taille: number;
  largeur: number;
  hauteur: number;
  alt: string;
  ajouteLe: string;
};

export type Revision = {
  id: string;
  /** Horodatage ISO de l'enregistrement remplacé */
  enregistreeLe: string;
  par: string;
  article: Article;
};

export const etatsArticle: Record<EtatArticle, { libelle: string; classes: string }> = {
  publie: { libelle: "Publié", classes: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  programme: { libelle: "Programmé", classes: "bg-sky-50 text-sky-700 ring-sky-200" },
  brouillon: { libelle: "Brouillon", classes: "bg-ink/5 text-ink/70 ring-ink/15" },
};

/** Maintenant à Paris, « AAAA-MM-JJTHH:MM » (comparable par ordre alphabétique avec `datePublication`). */
export function maintenantParis(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function etatArticle(a: Pick<Article, "statut" | "datePublication">, maintenant = maintenantParis()): EtatArticle {
  if (a.statut === "brouillon") return "brouillon";
  return a.datePublication > maintenant ? "programme" : "publie";
}

/** « Mon titre d'article » -> « mon-titre-d-article » */
export function slugifier(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");
}

export const SLUG_VALIDE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** « 2026-09-23T09:00 » -> « 23/09/2026 à 09:00 » */
export function formatDateHeure(valeur: string) {
  if (!valeur) return "";
  const [date, heure] = valeur.split("T");
  const [a, m, j] = date.split("-");
  return heure ? `${j}/${m}/${a} à ${heure.slice(0, 5)}` : `${j}/${m}/${a}`;
}

/** Texte brut d'un contenu HTML (comptage de mots, extrait automatique) */
export function texteBrut(html: string) {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function compterMots(html: string) {
  const t = texteBrut(html);
  return t ? t.split(" ").length : 0;
}

/** Temps de lecture estimé, en minutes (230 mots / min) */
export const tempsLecture = (mots: number) => Math.max(1, Math.round(mots / 230));

export const LIMITES_SEO = { titre: 60, description: 160 };

export const auteurParDefaut = "Rédaction Vench";

/** Extrait automatique : début des paragraphes de l'article (sans les intertitres), ~220 caractères */
export function extraitAuto(html: string, max = 220) {
  const paragraphes = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => texteBrut(m[1])).filter(Boolean);
  const t = (paragraphes.length ? paragraphes.join(" ") : texteBrut(html)).trim();
  return t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, "")}…`;
}
