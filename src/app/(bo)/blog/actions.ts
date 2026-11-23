"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  ajouterMedia,
  articleParId,
  listerCategories,
  modifierAltMedia,
  reordonnerCategorie,
  revisionsArticle,
  sauverArticle,
  sauverCategorie,
  slugDisponible,
  slugPris,
  supprimerArticle,
  supprimerCategorie,
  supprimerMedia,
} from "@/lib/blog/donnees";
import { nettoyerHtml, notifierSite, type ResultatSynchro } from "@/lib/blog/integration";
import { auteurParDefaut, etatArticle, extraitAuto, maintenantParis, SLUG_VALIDE, slugifier, texteBrut, type Article, type Media } from "@/lib/blog/types";
import { utilisateurConnecte } from "@/lib/session";

// Server Actions du CMS. Chaque modification d'un article visible (ou qui l'a été) prévient le site public.

const texte = (fd: FormData, cle: string) => String(fd.get(cle) ?? "").trim();

async function utilisateur() {
  const u = await utilisateurConnecte();
  if (!u) redirect("/connexion");
  return u;
}

function rafraichirBo() {
  revalidatePath("/blog", "layout");
}

/** Article sans ses horodatages (recalculés à l'enregistrement) */
function sansHorodatage(a: Article): Omit<Article, "creeLe" | "modifieLe"> {
  const copie: Partial<Article> = { ...a };
  delete copie.creeLe;
  delete copie.modifieLe;
  return copie as Omit<Article, "creeLe" | "modifieLe">;
}

const q = (synchro: ResultatSynchro | null) => (synchro && !synchro.ok ? `&synchro=${encodeURIComponent(synchro.message)}` : "");

// ---------------------------------------------------------------- Articles

export type EtatEditeur = { erreur?: string; champ?: string } | null;

export async function enregistrerArticle(_: EtatEditeur, fd: FormData): Promise<EtatEditeur> {
  const par = await utilisateur();
  const id = texte(fd, "id") || undefined;
  const intention = texte(fd, "intention") as "brouillon" | "publier" | "enregistrer" | "depublier";

  const titre = texte(fd, "titre");
  if (!titre) return { erreur: "Le titre est obligatoire.", champ: "titre" };

  const slug = slugifier(texte(fd, "slug") || titre);
  if (!SLUG_VALIDE.test(slug)) return { erreur: "L'adresse (slug) n'est pas valide.", champ: "slug" };
  if (await slugPris(slug, id)) return { erreur: `L'adresse « ${slug} » est déjà utilisée par un autre article.`, champ: "slug" };

  const categories = await listerCategories();
  const categorie = texte(fd, "categorie");
  if (!categories.some((c) => c.slug === categorie)) return { erreur: "Choisissez une catégorie.", champ: "categorie" };

  const contenuHtml = nettoyerHtml(String(fd.get("contenuHtml") ?? ""));
  const brut = texteBrut(contenuHtml);

  const precedent = id ? await articleParId(id) : null;
  if (id && !precedent) return { erreur: "Cet article n'existe plus." };

  let statut = precedent?.statut ?? "brouillon";
  if (intention === "publier") statut = "publie";
  if (intention === "brouillon" || intention === "depublier") statut = "brouillon";

  let datePublication = texte(fd, "datePublication");
  if (datePublication && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(datePublication)) return { erreur: "La date de publication n'est pas valide.", champ: "datePublication" };
  // Sans date : publication immédiate (la date reste vide tant que l'article est un brouillon)
  if (!datePublication && statut === "publie") datePublication = maintenantParis();

  if (statut === "publie") {
    if (!brut) return { erreur: "L'article est vide : rédigez le contenu avant de le publier.", champ: "contenu" };
    const desc = texte(fd, "description");
    if (!desc && !texte(fd, "extrait")) return { erreur: "Renseignez l'extrait ou la meta description avant de publier.", champ: "extrait" };
  }

  const extrait = texte(fd, "extrait") || extraitAuto(contenuHtml);
  const { article } = await sauverArticle(
    {
      id,
      slug,
      titre,
      categorie,
      statut,
      datePublication,
      auteur: texte(fd, "auteur") || auteurParDefaut,
      extrait,
      description: texte(fd, "description"),
      titreSeo: texte(fd, "titreSeo"),
      image: texte(fd, "image"),
      imageAlt: texte(fd, "imageAlt"),
      contenuHtml,
      ancienneUrl: texte(fd, "ancienneUrl"),
      misEnAvant: fd.get("misEnAvant") === "on",
      noindex: fd.get("noindex") === "on",
    },
    par,
  );

  // Le site n'est prévenu que si l'article y est (ou y était) visible
  const visible = (a: typeof precedent) => !!a && etatArticle(a) !== "brouillon";
  const synchro = visible(article) || visible(precedent) ? await notifierSite([article.slug, ...(precedent && precedent.slug !== article.slug ? [precedent.slug] : [])]) : null;

  rafraichirBo();
  const ok = {
    publier: etatArticle(article) === "programme" ? "programme" : "publie",
    brouillon: "brouillon",
    depublier: "depublie",
    enregistrer: "enregistre",
  }[intention] ?? "enregistre";
  redirect(`/blog/${article.id}?ok=${ok}${q(synchro)}`);
}

export async function supprimerArticleAction(fd: FormData) {
  await utilisateur();
  const supprime = await supprimerArticle(texte(fd, "id"));
  const synchro = supprime && etatArticle(supprime) !== "brouillon" ? await notifierSite([supprime.slug]) : null;
  rafraichirBo();
  redirect(`/blog?ok=supprime${q(synchro)}`);
}

export async function dupliquerArticle(fd: FormData) {
  const par = await utilisateur();
  const source = await articleParId(texte(fd, "id"));
  if (!source) redirect("/blog");
  const { article } = await sauverArticle(
    {
      ...sansHorodatage(source),
      id: undefined,
      titre: `${source.titre} (copie)`,
      slug: await slugDisponible(`${source.slug}-copie`),
      statut: "brouillon",
      datePublication: "",
      ancienneUrl: "",
      misEnAvant: false,
    },
    par,
  );
  rafraichirBo();
  redirect(`/blog/${article.id}?ok=duplique`);
}

/** Publication / dépublication rapide depuis la liste */
export async function basculerPublication(fd: FormData) {
  const par = await utilisateur();
  const a = await articleParId(texte(fd, "id"));
  if (!a) redirect("/blog");
  const publier = a.statut === "brouillon";
  await sauverArticle({ ...sansHorodatage(a), statut: publier ? "publie" : "brouillon", datePublication: publier && !a.datePublication ? maintenantParis() : a.datePublication }, par);
  const synchro = await notifierSite([a.slug]);
  rafraichirBo();
  redirect(`${texte(fd, "retour") || "/blog"}${texte(fd, "retour").includes("?") ? "&" : "?"}ok=${publier ? "publie" : "depublie"}${q(synchro)}`);
}

export async function restaurerRevision(fd: FormData) {
  const par = await utilisateur();
  const id = texte(fd, "id");
  const revision = (await revisionsArticle(id)).find((r) => r.id === texte(fd, "revision"));
  if (!revision) redirect(`/blog/${id}`);
  const reste = sansHorodatage(revision.article);
  const precedent = await articleParId(id);
  // La version restaurée garde l'adresse actuelle si une autre fiche a pris l'ancienne
  const slug = (await slugPris(reste.slug, id)) ? (precedent?.slug ?? reste.slug) : reste.slug;
  const { article } = await sauverArticle({ ...reste, slug, id }, par);
  const synchro = etatArticle(article) !== "brouillon" || (precedent && etatArticle(precedent) !== "brouillon") ? await notifierSite([article.slug]) : null;
  rafraichirBo();
  redirect(`/blog/${id}?ok=restaure${q(synchro)}`);
}

/** Proposition d'adresse unique à partir du titre (éditeur) */
export async function proposerSlug(titre: string, id?: string) {
  await utilisateur();
  return slugDisponible(titre, id);
}

/** Resynchronisation manuelle du site (page Paramètres du blog) */
export async function synchroniserSite(): Promise<ResultatSynchro> {
  await utilisateur();
  return notifierSite();
}

// ---------------------------------------------------------------- Médiathèque

export type ResultatTeleversement = { media?: Media; erreur?: string };

/** Téléversement d'une image (un fichier par appel, pour suivre la progression côté client) */
export async function televerserMedia(fd: FormData): Promise<ResultatTeleversement> {
  await utilisateur();
  const fichier = fd.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) return { erreur: "Aucun fichier reçu." };
  try {
    const media = await ajouterMedia(fichier, texte(fd, "alt"));
    revalidatePath("/blog/medias");
    return { media };
  } catch (e) {
    return { erreur: e instanceof Error ? e.message : "Le fichier n'a pas pu être enregistré." };
  }
}

export async function enregistrerAltMedia(fichier: string, alt: string) {
  await utilisateur();
  await modifierAltMedia(fichier, alt.trim());
  revalidatePath("/blog/medias");
}

export async function supprimerMediaAction(fichier: string): Promise<{ erreur?: string }> {
  await utilisateur();
  try {
    await supprimerMedia(fichier);
    revalidatePath("/blog/medias");
    return {};
  } catch (e) {
    return { erreur: e instanceof Error ? e.message : "Suppression impossible." };
  }
}

// ---------------------------------------------------------------- Catégories

export type EtatCategorie = { erreur?: string; succes?: string } | null;

export async function enregistrerCategorie(_: EtatCategorie, fd: FormData): Promise<EtatCategorie> {
  await utilisateur();
  const libelle = texte(fd, "libelle");
  if (!libelle) return { erreur: "Le libellé est obligatoire." };
  const slug = slugifier(texte(fd, "slug") || libelle);
  if (!SLUG_VALIDE.test(slug)) return { erreur: "L'identifiant n'est pas valide." };
  const ancien = texte(fd, "ancienSlug") || undefined;
  try {
    await sauverCategorie({ slug, libelle, libelleCourt: texte(fd, "libelleCourt") || libelle, description: texte(fd, "description") }, ancien);
  } catch (e) {
    return { erreur: e instanceof Error ? e.message : "Enregistrement impossible." };
  }
  const synchro = await notifierSite();
  rafraichirBo();
  return { succes: `Catégorie « ${libelle} » ${ancien ? "modifiée" : "créée"}.${synchro.ok ? "" : ` ${synchro.message}`}` };
}

export async function supprimerCategorieAction(_: EtatCategorie, fd: FormData): Promise<EtatCategorie> {
  await utilisateur();
  try {
    await supprimerCategorie(texte(fd, "slug"));
  } catch (e) {
    return { erreur: e instanceof Error ? e.message : "Suppression impossible." };
  }
  await notifierSite();
  rafraichirBo();
  return { succes: "Catégorie supprimée." };
}

export async function deplacerCategorie(fd: FormData) {
  await utilisateur();
  await reordonnerCategorie(texte(fd, "slug"), texte(fd, "sens") === "haut" ? -1 : 1);
  await notifierSite();
  rafraichirBo();
}
