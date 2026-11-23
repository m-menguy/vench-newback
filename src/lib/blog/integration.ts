import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { urlSite } from "@/lib/navigation";

import { etatArticle, maintenantParis, tempsLecture, compterMots, type Article, type Categorie } from "./types";

// Intégration avec le site public (vench-newfront).
// Un seul secret partagé, CMS_SECRET (identique des deux côtés), sert à :
//  - lire les brouillons via l'API (en-tête Authorization: Bearer <secret>) ;
//  - signer l'appel de revalidation envoyé au site après chaque modification ;
//  - signer les liens d'aperçu (mode brouillon du site), valables une heure.

const SECRET_DEV = "vench-cms-dev";

export function secretCms() {
  return process.env.CMS_SECRET ?? (process.env.NODE_ENV === "development" ? SECRET_DEV : undefined);
}

export function egal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** La requête présente-t-elle la clé d'API du CMS ? */
export function requeteAutorisee(request: Request) {
  const secret = secretCms();
  const entete = request.headers.get("authorization") ?? "";
  return !!secret && entete.startsWith("Bearer ") && egal(entete.slice(7), secret);
}

// ---------------------------------------------------------------- Revalidation du site

export type ResultatSynchro = { ok: boolean; message: string };

/** Prévient le site public que le blog a changé (il vide son cache « blog »). */
export async function notifierSite(slugs: string[] = []): Promise<ResultatSynchro> {
  const secret = secretCms();
  if (!secret) return { ok: false, message: "CMS_SECRET n'est pas configuré : le site se mettra à jour à l'expiration de son cache." };
  try {
    const r = await fetch(`${urlSite}/api/revalidation`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: JSON.stringify({ tags: ["blog", ...slugs.map((s) => `blog:${s}`)] }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!r.ok) return { ok: false, message: `Le site a refusé la mise à jour (HTTP ${r.status}).` };
    return { ok: true, message: "Le site a été mis à jour." };
  } catch {
    return { ok: false, message: "Le site n'a pas pu être joint : il se mettra à jour à l'expiration de son cache (1 h au plus)." };
  }
}

// ---------------------------------------------------------------- Aperçu sur le site

/** Signature HMAC d'un lien d'aperçu (vérifiée par le site avec le même secret) */
export function signerApercu(slug: string, expiration: number) {
  return createHmac("sha256", secretCms() ?? "").update(`${slug}.${expiration}`).digest("hex");
}

/** Lien qui ouvre l'article sur le site en mode brouillon (même non publié) */
export function lienApercu(slug: string) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const sp = new URLSearchParams({ slug, exp: String(exp), sig: signerApercu(slug, exp) });
  return `${urlSite}/api/apercu?${sp}`;
}

export const lienPublic = (slug: string) => `${urlSite}/blog/${slug}`;

// ---------------------------------------------------------------- Format de l'API publique

export type ArticlePublic = ReturnType<typeof versPublic>;

export function versPublic(a: Article, categories: Categorie[], maintenant = maintenantParis()) {
  const c = categories.find((x) => x.slug === a.categorie);
  return {
    slug: a.slug,
    titre: a.titre,
    titreSeo: a.titreSeo || a.titre,
    categorie: c?.libelle ?? a.categorie,
    categorieSlug: a.categorie,
    categorieCourte: c?.libelleCourt ?? c?.libelle ?? a.categorie,
    /** AAAA-MM-JJ */
    date: a.datePublication.slice(0, 10),
    datePublication: a.datePublication,
    dateModification: a.modifieLe,
    auteur: a.auteur,
    description: a.description,
    extrait: a.extrait,
    image: a.image || undefined,
    imageAlt: a.imageAlt,
    ancienneUrl: a.ancienneUrl || undefined,
    misEnAvant: a.misEnAvant,
    noindex: a.noindex,
    tempsLecture: tempsLecture(compterMots(a.contenuHtml)),
    etat: etatArticle(a, maintenant),
    contenuHtml: a.contenuHtml,
  };
}

export const categoriePublique = (c: Categorie) => ({
  slug: c.slug,
  libelle: c.libelle,
  libelleCourt: c.libelleCourt,
  description: c.description,
});

/** Nettoyage de sécurité du HTML saisi (mode source) : scripts, gestionnaires d'évènements, URL javascript: */
export function nettoyerHtml(html: string) {
  return html
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|form|link|meta|base)\b[^>]*>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["']?)\s*(javascript|vbscript|data:text\/html)[^"'\s>]*\2/gi, '$1="#"')
    .trim();
}
