"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { rechercherVendeurs } from "@/lib/donnees";
import { COOKIE_SESSION, motDePasseValide } from "@/lib/session";
import type { TypeVendeur } from "@/lib/types";

// Server Actions du back office. Les enregistrements sont simulés : chaque action valide la saisie
// puis redirige avec un message ; les appels à l'API sont à brancher aux endroits marqués TODO.

export type EtatFormulaire = { erreur?: string; succes?: string } | null;

const texte = (fd: FormData, cle: string) => String(fd.get(cle) ?? "").trim();

// ---------------------------------------------------------------- Session

export async function connexion(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const identifiant = texte(fd, "identifiant");
  if (!identifiant || !motDePasseValide(texte(fd, "motDePasse"))) return { erreur: "Identifiant ou mot de passe incorrect." };
  (await cookies()).set(COOKIE_SESSION, identifiant, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 10,
  });
  const retour = texte(fd, "retour");
  redirect(retour.startsWith("/") && !retour.startsWith("//") ? retour : "/ventes");
}

export async function deconnexion() {
  (await cookies()).delete(COOKIE_SESSION);
  redirect("/connexion");
}

// ---------------------------------------------------------------- Ventes

export async function genererVenteIA(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const fichier = fd.get("fichier");
  const contenu = texte(fd, "texte");
  const aFichier = fichier instanceof File && fichier.size > 0;
  if (!aFichier && !contenu) return { erreur: "Déposez un document ou collez le texte de l'annonce." };
  if (aFichier && !/\.(jpe?g|png|pdf)$/i.test(fichier.name)) return { erreur: "Format non accepté (jpg, png ou pdf)." };
  // TODO : envoyer le document / texte au service d'extraction IA puis ouvrir la saisie pré-remplie.
  redirect("/ventes/saisir?ia=1");
}

export async function enregistrerVente(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const manquants = [
    ["titre", "le titre"],
    ["dateVente", "la date de vente"],
    ["tribunal", "le tribunal"],
    ["miseAPrix", "la mise à prix"],
    ["codePostal", "le code postal"],
    ["ville", "la ville"],
  ].filter(([cle]) => !texte(fd, cle));
  if (manquants.length) return { erreur: `Merci de renseigner ${manquants.map(([, l]) => l).join(", ")}.` };
  if (!fd.getAll("vendeurs").length) return { erreur: "Ajoutez au moins un vendeur / mandataire." };
  // TODO : POST / PUT de la vente vers l'API.
  const id = texte(fd, "id");
  redirect(id ? `/ventes/rechercher?id=${id}&ok=modifiee` : "/ventes/rechercher?ok=creee");
}

export async function enregistrerResultat(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  if (!texte(fd, "venteId")) return { erreur: "Choisissez la vente concernée (étape 2)." };
  const resultat = texte(fd, "resultat");
  if (resultat === "Vente adjugée à") {
    if (!(Number(texte(fd, "prix")) > 0)) return { erreur: "Indiquez le prix d'adjudication." };
    if (!texte(fd, "avocatId")) return { erreur: "Choisissez l'avocat adjudicataire (étape 4)." };
  }
  // TODO : enregistrer le résultat via l'API.
  return { succes: `Résultat « ${resultat} » enregistré pour la vente n° ${texte(fd, "venteId")}.` };
}

export type VendeurTrouve = { id: number; type: TypeVendeur; nom: string; adresse: string; telephone: string };

/** Recherche de vendeurs (saisie de vente, avocat adjudicataire) : 20 résultats au plus */
export async function chercherVendeurs(type: TypeVendeur, nom: string, telephone = ""): Promise<VendeurTrouve[]> {
  const liste = await rechercherVendeurs({ type, nom, telephone });
  return liste.map((v) => ({
    id: v.id,
    type: v.type,
    nom: v.nom,
    adresse: `${v.adresse} ${v.codePostal} ${v.ville}`,
    telephone: v.telephone ?? "",
  }));
}

// ---------------------------------------------------------------- Abonnés & vendeurs

export async function enregistrerAbonne(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  if (!texte(fd, "nom") || !texte(fd, "email")) return { erreur: "Le nom et l'e-mail sont obligatoires." };
  // TODO : mise à jour de l'abonné via l'API.
  redirect("/abonnes?ok=1");
}

export async function enregistrerVendeur(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  if (!texte(fd, "nomFamille") && !texte(fd, "cabinet")) return { erreur: "Renseignez le nom ou le nom du cabinet." };
  if (!texte(fd, "ville")) return { erreur: "La ville est obligatoire." };
  const cp = texte(fd, "codePostal");
  if (cp && !/^\d{5}$/.test(cp)) return { erreur: "Le code postal doit comporter 5 chiffres." };
  const email = texte(fd, "email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erreur: "L'adresse e-mail n'est pas valide." };
  // TODO : création / mise à jour du vendeur via l'API. Le nom affiché dans les listes est le cabinet
  // s'il existe, sinon « Titre NOM Prénom » ; temporaire === "oui", widget === "on".
  const slug = texte(fd, "slug");
  const id = texte(fd, "id");
  redirect(id ? `/vendeurs/${slug}/${id}?ok=1` : `/vendeurs/${slug}?ok=1`);
}

export async function transfererVentes(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const source = texte(fd, "source");
  const cible = texte(fd, "cible");
  if (!source || !cible) return { erreur: "Indiquez les identifiants des deux fiches." };
  if (source === cible) return { erreur: "Les deux fiches doivent être différentes." };
  // TODO : transférer les ventes de la fiche source vers la fiche cible, puis supprimer la source.
  return { succes: `Les ventes de la fiche n° ${source} ont été transférées vers la fiche n° ${cible}.` };
}

// ---------------------------------------------------------------- Anonymisation

export async function anonymiserDocument(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const fichier = fd.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) return { erreur: "Déposez un document à anonymiser." };
  if (!/\.(jpe?g|png|pdf)$/i.test(fichier.name)) return { erreur: "Format non accepté (jpg, png ou pdf)." };
  // TODO : appeler le service d'anonymisation et renvoyer le document traité.
  return { succes: `« ${fichier.name} » a été transmis au service d'anonymisation.` };
}
