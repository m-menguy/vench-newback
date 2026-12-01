"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { utilisateurConnecte } from "@/lib/session";
import { sauverTribunal } from "@/lib/tribunaux";

export type EtatTribunal = { erreur?: string; succes?: string } | null;

const texte = (fd: FormData, cle: string) => String(fd.get(cle) ?? "").trim();

export async function enregistrerTribunal(_: EtatTribunal, fd: FormData): Promise<EtatTribunal> {
  if (!(await utilisateurConnecte())) redirect("/connexion");

  const code = texte(fd, "code");
  const nom = texte(fd, "nom");
  if (!nom) return { erreur: "Le nom du tribunal est obligatoire." };
  const codePostal = texte(fd, "codePostal").replace(/\s/g, "");
  if (codePostal && !/^\d{5}$/.test(codePostal)) return { erreur: "Le code postal doit comporter 5 chiffres." };

  const ok = await sauverTribunal(code, {
    nom,
    juridiction: texte(fd, "juridiction"),
    adresse: texte(fd, "adresse"),
    codePostal,
    departement: texte(fd, "departement").toUpperCase(),
    nomDepartement: texte(fd, "nomDepartement"),
    region: texte(fd, "region"),
    telephone: texte(fd, "telephone"),
    fax: texte(fd, "fax"),
    lieuConsultation: texte(fd, "lieuConsultation"),
  });
  if (!ok) return { erreur: "Ce tribunal n'existe plus dans l'annuaire." };

  revalidatePath("/tribunaux", "layout");
  return { succes: "La fiche du tribunal a été enregistrée." };
}
