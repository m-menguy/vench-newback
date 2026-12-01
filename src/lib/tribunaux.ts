import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { connection } from "next/server";

import tribunauxInitiaux from "@/data/tribunaux-initiaux.json";
import { slugifier } from "@/lib/blog/types";
import { contient } from "@/lib/format";

// Annuaire des tribunaux : fichier JSON dans TRIBUNAUX_DOSSIER (par défaut ./donnees/tribunaux, hors dépôt git).
// Au premier accès, il est créé à partir de src/data/tribunaux-initiaux.json, construit le 01/12/2026 à partir de
// l'annuaire de l'administration (DILA, téléphones / fax / commune) et du jeu data.gouv « tribunaux-judiciaires.csv » (adresses),
// limité aux 176 tribunaux proposés sur vench.fr (mêmes codes que `tribunaux` du référentiel).
// Point unique à remplacer par l'API / la base : les appelants ne manipulent que les fonctions ci-dessous.

export type Tribunal = {
  /** Code utilisé par les ventes (ex. « AIX EN PROVENCE ») */
  code: string;
  nom: string;
  /** Tribunal judiciaire, de proximité, de première instance… */
  juridiction: string;
  adresse: string;
  codePostal: string;
  departement: string;
  nomDepartement: string;
  region: string;
  telephone: string;
  fax: string;
  lieuConsultation: string;
  /** Fiche sur lannuaire.service-public.gouv.fr */
  annuaire: string;
};

const DOSSIER = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.TRIBUNAUX_DOSSIER ?? "donnees/tribunaux");
const FICHIER = path.join(DOSSIER, "tribunaux.json");

export const slugTribunal = (t: Pick<Tribunal, "code">) => slugifier(t.code);

async function lire(): Promise<Tribunal[]> {
  // Données modifiables : jamais figées au moment de la construction (build)
  await connection();
  try {
    return JSON.parse(await readFile(FICHIER, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    const valeur = tribunauxInitiaux as Tribunal[];
    await ecrire(valeur);
    return valeur;
  }
}

async function ecrire(valeur: Tribunal[]) {
  await mkdir(DOSSIER, { recursive: true });
  const temporaire = `${FICHIER}.${randomUUID()}.tmp`;
  await writeFile(temporaire, JSON.stringify(valeur, null, 1));
  await rename(temporaire, FICHIER);
}

// File d'attente : une seule modification à la fois (lecture → transformation → écriture)
let file: Promise<unknown> = Promise.resolve();

export async function listerTribunaux({ q = "", region = "" }: { q?: string; region?: string } = {}) {
  const liste = await lire();
  return liste.filter(
    (t) =>
      (!region || t.region === region) &&
      (!q || [t.nom, t.code, t.codePostal, t.departement, t.nomDepartement, t.adresse].some((c) => contient(c, q))),
  );
}

export async function tribunalParSlug(slug: string) {
  return (await lire()).find((t) => slugTribunal(t) === slug) ?? null;
}

/** Remplace la fiche du tribunal `code` (le code, référencé par les ventes, n'est pas modifiable) */
export function sauverTribunal(code: string, champs: Omit<Tribunal, "code" | "annuaire">) {
  const suite = file.then(async () => {
    const liste = await lire();
    const i = liste.findIndex((t) => t.code === code);
    if (i < 0) return false;
    liste[i] = { ...liste[i], ...champs };
    await ecrire(liste);
    return true;
  });
  file = suite.catch(() => undefined);
  return suite;
}
