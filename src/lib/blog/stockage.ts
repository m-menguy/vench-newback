import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { connection } from "next/server";

import articlesInitiaux from "@/data/blog/articles-initiaux.json";
import categoriesInitiales from "@/data/blog/categories-initiales.json";

import type { Article, Categorie, Media, Revision } from "./types";

// Stockage du CMS : fichiers JSON dans CMS_DOSSIER (par défaut ./donnees/blog, hors dépôt git).
// Au premier accès, les fichiers sont créés à partir des articles importés de l'ancien site.
// Point unique à remplacer par une base de données : les appelants ne manipulent que les fonctions ci-dessous.
// Les écritures sont sérialisées dans le processus et atomiques (fichier temporaire puis renommage).

// (Commentaire turbopackIgnore : dossier de données lu à l'exécution, à ne pas inclure dans le build)
export const DOSSIER = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.CMS_DOSSIER ?? "donnees/blog");
export const DOSSIER_MEDIAS = path.join(DOSSIER, "medias");

type Collections = {
  articles: Article[];
  categories: Categorie[];
  medias: Media[];
  revisions: Record<string, Revision[]>;
};

const initiales: { [K in keyof Collections]: () => Collections[K] } = {
  articles: () => articlesInitiaux as Article[],
  categories: () => categoriesInitiales as Categorie[],
  medias: () => [],
  revisions: () => ({}),
};

async function lire<K extends keyof Collections>(nom: K): Promise<Collections[K]> {
  // Données modifiables : jamais figées au moment de la construction (build)
  await connection();
  try {
    return JSON.parse(await readFile(path.join(DOSSIER, `${nom}.json`), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    const valeur = initiales[nom]();
    await ecrire(nom, valeur);
    return valeur;
  }
}

async function ecrire<K extends keyof Collections>(nom: K, valeur: Collections[K]) {
  await mkdir(DOSSIER, { recursive: true });
  const cible = path.join(DOSSIER, `${nom}.json`);
  const temporaire = `${cible}.${randomUUID()}.tmp`;
  await writeFile(temporaire, JSON.stringify(valeur, null, 1));
  await rename(temporaire, cible);
}

// File d'attente : une seule modification à la fois (lecture → transformation → écriture)
let file: Promise<unknown> = Promise.resolve();

export function modifier<K extends keyof Collections, R>(nom: K, fn: (valeur: Collections[K]) => R | Promise<R>): Promise<R> {
  const suite = file.then(async () => {
    const valeur = await lire(nom);
    const resultat = await fn(valeur);
    await ecrire(nom, valeur);
    return resultat;
  });
  file = suite.catch(() => undefined);
  return suite;
}

export const lireArticles = () => lire("articles");
export const lireCategories = () => lire("categories");
export const lireMedias = () => lire("medias");
export const lireRevisions = () => lire("revisions");
