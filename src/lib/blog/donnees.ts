import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import { contient } from "@/lib/format";

import { DOSSIER_MEDIAS, lireArticles, lireCategories, lireMedias, lireRevisions, modifier } from "./stockage";
import { etatArticle, maintenantParis, slugifier, type Article, type Categorie, type EtatArticle, type Media, type Revision } from "./types";

// ---------------------------------------------------------------- Articles

export const trisArticles = {
  "publication-desc": { libelle: "Date de publication (récente)" },
  "publication-asc": { libelle: "Date de publication (ancienne)" },
  "modification-desc": { libelle: "Dernière modification" },
  "titre-asc": { libelle: "Titre (A → Z)" },
} as const;
export type TriArticles = keyof typeof trisArticles;

export type FiltresArticles = { q?: string; etat?: EtatArticle; categorie?: string; tri?: TriArticles; page?: number };

export const ARTICLES_PAR_PAGE = 20;

export async function listerArticles({ q = "", etat, categorie, tri = "publication-desc", page = 1 }: FiltresArticles) {
  const maintenant = maintenantParis();
  const tous = await lireArticles();
  const compteurs: Record<EtatArticle | "tous", number> = { tous: tous.length, publie: 0, programme: 0, brouillon: 0 };
  for (const a of tous) compteurs[etatArticle(a, maintenant)]++;

  const liste = tous
    .filter(
      (a) =>
        (!etat || etatArticle(a, maintenant) === etat) &&
        (!categorie || a.categorie === categorie) &&
        (!q || contient(a.titre, q) || contient(a.slug, q) || contient(a.extrait, q)),
    )
    .sort((a, b) => {
      switch (tri) {
        case "publication-asc":
          return a.datePublication.localeCompare(b.datePublication);
        case "modification-desc":
          return b.modifieLe.localeCompare(a.modifieLe);
        case "titre-asc":
          return a.titre.localeCompare(b.titre, "fr");
        default:
          return b.datePublication.localeCompare(a.datePublication);
      }
    });

  const pages = Math.max(1, Math.ceil(liste.length / ARTICLES_PAR_PAGE));
  const p = Math.min(Math.max(1, page), pages);
  return {
    elements: liste.slice((p - 1) * ARTICLES_PAR_PAGE, p * ARTICLES_PAR_PAGE),
    total: liste.length,
    page: p,
    pages,
    compteurs,
  };
}

export async function articleParId(id: string) {
  return (await lireArticles()).find((a) => a.id === id) ?? null;
}

export async function articleParSlug(slug: string) {
  return (await lireArticles()).find((a) => a.slug === slug) ?? null;
}

/** Slug libre (hors article `sauf`) : ajoute -2, -3… si besoin */
export async function slugDisponible(souhaite: string, sauf?: string) {
  const pris = new Set((await lireArticles()).filter((a) => a.id !== sauf).map((a) => a.slug));
  const base = slugifier(souhaite) || "article";
  let slug = base;
  for (let i = 2; pris.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

export async function slugPris(slug: string, sauf?: string) {
  return (await lireArticles()).some((a) => a.slug === slug && a.id !== sauf);
}

const MAX_REVISIONS = 20;

/** Crée ou met à jour un article. L'ancienne version est conservée dans l'historique. */
export async function sauverArticle(donnees: Omit<Article, "id" | "creeLe" | "modifieLe"> & { id?: string }, par: string) {
  const maintenant = new Date().toISOString();
  let precedent: Article | undefined;
  const article = await modifier("articles", (articles) => {
    const i = donnees.id ? articles.findIndex((a) => a.id === donnees.id) : -1;
    if (donnees.id && i < 0) throw new Error("Article introuvable.");
    precedent = i >= 0 ? articles[i] : undefined;
    const a: Article = {
      ...donnees,
      id: precedent?.id ?? randomUUID().replace(/-/g, "").slice(0, 10),
      creeLe: precedent?.creeLe ?? maintenant,
      modifieLe: maintenant,
    };
    if (i >= 0) articles[i] = a;
    else articles.push(a);
    return a;
  });
  if (precedent) await ajouterRevision(precedent, par);
  return { article, precedent };
}

async function ajouterRevision(article: Article, par: string) {
  await modifier("revisions", (revisions) => {
    const liste = revisions[article.id] ?? [];
    liste.unshift({ id: randomUUID().slice(0, 8), enregistreeLe: article.modifieLe, par, article });
    revisions[article.id] = liste.slice(0, MAX_REVISIONS);
  });
}

export async function revisionsArticle(id: string): Promise<Revision[]> {
  return (await lireRevisions())[id] ?? [];
}

export async function supprimerArticle(id: string) {
  const supprime = await modifier("articles", (articles) => {
    const i = articles.findIndex((a) => a.id === id);
    return i >= 0 ? articles.splice(i, 1)[0] : null;
  });
  await modifier("revisions", (revisions) => {
    delete revisions[id];
  });
  return supprime;
}

export async function articlesPublics(maintenant = maintenantParis()) {
  return (await lireArticles())
    .filter((a) => etatArticle(a, maintenant) === "publie")
    .sort((a, b) => b.datePublication.localeCompare(a.datePublication));
}

// ---------------------------------------------------------------- Catégories

export const listerCategories = lireCategories;

export async function categoriesAvecCompteurs() {
  const [categories, articles] = await Promise.all([lireCategories(), lireArticles()]);
  return categories.map((c) => ({ ...c, articles: articles.filter((a) => a.categorie === c.slug).length }));
}

export async function sauverCategorie(c: Categorie, ancienSlug?: string) {
  await modifier("categories", (categories) => {
    if (categories.some((x) => x.slug === c.slug && x.slug !== ancienSlug)) throw new Error("Une catégorie utilise déjà cet identifiant.");
    const i = ancienSlug ? categories.findIndex((x) => x.slug === ancienSlug) : -1;
    if (i >= 0) categories[i] = c;
    else categories.push(c);
  });
  // Changement d'identifiant : les articles suivent
  if (ancienSlug && ancienSlug !== c.slug) {
    await modifier("articles", (articles) => {
      for (const a of articles) if (a.categorie === ancienSlug) a.categorie = c.slug;
    });
  }
}

export async function supprimerCategorie(slug: string) {
  const utilisee = (await lireArticles()).filter((a) => a.categorie === slug).length;
  if (utilisee) throw new Error(`Cette catégorie contient ${utilisee} article${utilisee > 1 ? "s" : ""} : déplacez-les avant de la supprimer.`);
  await modifier("categories", (categories) => {
    const i = categories.findIndex((x) => x.slug === slug);
    if (i >= 0) categories.splice(i, 1);
  });
}

export async function reordonnerCategorie(slug: string, sens: -1 | 1) {
  await modifier("categories", (categories) => {
    const i = categories.findIndex((x) => x.slug === slug);
    const j = i + sens;
    if (i < 0 || j < 0 || j >= categories.length) return;
    [categories[i], categories[j]] = [categories[j], categories[i]];
  });
}

// ---------------------------------------------------------------- Médiathèque

export const TAILLE_MAX_MEDIA = 10 * 1024 * 1024;
const LARGEUR_MAX = 2000;
const TYPES_ACCEPTES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export const cheminMedia = (fichier: string) => `/medias/${fichier}`;

export async function listerMedias(q = "") {
  return (await lireMedias())
    .filter((m) => contient(m.nomOriginal, q) || contient(m.alt, q))
    .sort((a, b) => b.ajouteLe.localeCompare(a.ajouteLe));
}

/**
 * Enregistre une image : redimensionnée à 2000 px de large au plus et convertie en WebP
 * (les GIF animés sont conservés tels quels).
 */
export async function ajouterMedia(fichier: File, alt = ""): Promise<Media> {
  if (!TYPES_ACCEPTES.includes(fichier.type)) throw new Error(`« ${fichier.name} » : format non accepté (jpg, png, webp, gif, avif).`);
  if (fichier.size > TAILLE_MAX_MEDIA) throw new Error(`« ${fichier.name} » dépasse 10 Mo.`);

  const entree = Buffer.from(await fichier.arrayBuffer());
  const base = slugifier(fichier.name.replace(/\.[^.]+$/, "")).slice(0, 60) || "image";
  const suffixe = randomUUID().slice(0, 6);
  const anime = fichier.type === "image/gif" && ((await sharp(entree).metadata()).pages ?? 1) > 1;

  let sortie: Buffer;
  let nom: string;
  let type: string;
  if (anime) {
    sortie = entree;
    nom = `${base}-${suffixe}.gif`;
    type = "image/gif";
  } else {
    sortie = await sharp(entree).rotate().resize({ width: LARGEUR_MAX, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    nom = `${base}-${suffixe}.webp`;
    type = "image/webp";
  }
  const meta = await sharp(sortie).metadata();

  await mkdir(DOSSIER_MEDIAS, { recursive: true });
  await writeFile(path.join(DOSSIER_MEDIAS, nom), sortie);

  const media: Media = {
    fichier: nom,
    nomOriginal: fichier.name,
    type,
    taille: sortie.length,
    largeur: meta.width ?? 0,
    hauteur: meta.pageHeight ?? meta.height ?? 0,
    alt,
    ajouteLe: new Date().toISOString(),
  };
  await modifier("medias", (medias) => {
    medias.push(media);
  });
  return media;
}

export async function modifierAltMedia(fichier: string, alt: string) {
  await modifier("medias", (medias) => {
    const m = medias.find((x) => x.fichier === fichier);
    if (m) m.alt = alt;
  });
}

/** Articles qui utilisent un média (couverture ou contenu) */
export async function usagesMedia(fichier: string) {
  const chemin = cheminMedia(fichier);
  return (await lireArticles()).filter((a) => a.image === chemin || a.contenuHtml.includes(chemin));
}

export async function supprimerMedia(fichier: string) {
  const usages = await usagesMedia(fichier);
  if (usages.length) throw new Error(`Image utilisée par ${usages.length} article${usages.length > 1 ? "s" : ""} : « ${usages[0].titre} »${usages.length > 1 ? "…" : ""}`);
  await modifier("medias", (medias) => {
    const i = medias.findIndex((x) => x.fichier === fichier);
    if (i >= 0) medias.splice(i, 1);
  });
  await unlink(path.join(DOSSIER_MEDIAS, path.basename(fichier))).catch(() => undefined);
}

/** Nom de fichier de médiathèque valide (protège la lecture disque) */
export const FICHIER_MEDIA_VALIDE = /^[a-z0-9-]+\.(webp|gif)$/;
