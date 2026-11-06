"use client";

import Link from "next/link";
import { useActionState } from "react";

import { enregistrerVendeur } from "@/app/actions";
import { Champ, Message } from "@/components/ui";
import type { Vendeur } from "@/lib/types";

export function FicheVendeur({ slug, libelle, vendeur: v }: { slug: string; libelle: string; vendeur: Vendeur | null }) {
  const [etat, action, enCours] = useActionState(enregistrerVendeur, null);
  return (
    <form action={action} className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="page-title">{v ? v.nom : `Nouvelle fiche – ${libelle}`}</h1>
        <Link href={`/vendeurs/${slug}`} className="btn-ghost">
          ← Retour à la liste
        </Link>
      </div>
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      <input type="hidden" name="slug" value={slug} />
      {v && <input type="hidden" name="id" value={v.id} />}

      <section className="card grid gap-4 p-6 sm:grid-cols-6">
        <Champ label="Nom *" htmlFor="nom" className="sm:col-span-6">
          <input id="nom" name="nom" defaultValue={v?.nom} className="field" />
        </Champ>
        <Champ label="Adresse" htmlFor="adresse" className="sm:col-span-6">
          <input id="adresse" name="adresse" defaultValue={v?.adresse} className="field" />
        </Champ>
        <Champ label="Code postal" htmlFor="codePostal" className="sm:col-span-2">
          <input id="codePostal" name="codePostal" defaultValue={v?.codePostal} inputMode="numeric" maxLength={5} className="field" />
        </Champ>
        <Champ label="Ville *" htmlFor="ville" className="sm:col-span-4">
          <input id="ville" name="ville" defaultValue={v?.ville} className="field" />
        </Champ>
        <Champ label="Téléphone" htmlFor="telephone" className="sm:col-span-2">
          <input id="telephone" name="telephone" type="tel" defaultValue={v?.telephone} className="field" />
        </Champ>
        <Champ label="E-mail" htmlFor="email" className="sm:col-span-4">
          <input id="email" name="email" type="email" defaultValue={v?.email} className="field" />
        </Champ>
        <Champ label="Site web" htmlFor="siteWeb" className="sm:col-span-6">
          <input id="siteWeb" name="siteWeb" type="url" defaultValue={v?.siteWeb} placeholder="https://" className="field" />
        </Champ>
        <label className="flex items-center gap-2 text-sm sm:col-span-6">
          <input type="checkbox" name="temporaire" defaultChecked={v?.temporaire} className="size-4" />
          Fiche temporaire (à valider)
        </label>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary min-w-40" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
