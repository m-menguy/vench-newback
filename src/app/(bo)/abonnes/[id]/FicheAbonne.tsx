"use client";

import Link from "next/link";
import { useActionState } from "react";

import { enregistrerAbonne } from "@/app/actions";
import { Champ, Message } from "@/components/ui";
import type { Abonne } from "@/lib/types";

export function FicheAbonne({ abonne: a }: { abonne: Abonne }) {
  const [etat, action, enCours] = useActionState(enregistrerAbonne, null);
  return (
    <form action={action} className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="page-title">
          {a.prenom} {a.nom}
        </h1>
        <Link href="/abonnes" className="btn-ghost">
          ← Retour à la liste
        </Link>
      </div>
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      <input type="hidden" name="id" value={a.id} />

      <section className="card grid gap-4 p-6 sm:grid-cols-6">
        <h2 className="section-title sm:col-span-6">Identité et contact</h2>
        <Champ label="Civilité" htmlFor="civilite">
          <select id="civilite" name="civilite" defaultValue={a.civilite} className="field">
            <option value="">—</option>
            <option>M.</option>
            <option>Mme</option>
          </select>
        </Champ>
        <Champ label="Nom *" htmlFor="nom" className="sm:col-span-2">
          <input id="nom" name="nom" defaultValue={a.nom} className="field" />
        </Champ>
        <Champ label="Prénom" htmlFor="prenom" className="sm:col-span-3">
          <input id="prenom" name="prenom" defaultValue={a.prenom} className="field" />
        </Champ>
        <Champ label="E-mail *" htmlFor="email" className="sm:col-span-4">
          <input id="email" name="email" type="email" defaultValue={a.email} className="field" />
        </Champ>
        <Champ label="Téléphone" htmlFor="telephone" className="sm:col-span-2">
          <input id="telephone" name="telephone" type="tel" defaultValue={a.telephone} className="field" />
        </Champ>
        <Champ label="Code postal" htmlFor="codePostal" className="sm:col-span-2">
          <input id="codePostal" name="codePostal" defaultValue={a.codePostal} className="field" />
        </Champ>
        <Champ label="Ville" htmlFor="ville" className="sm:col-span-4">
          <input id="ville" name="ville" defaultValue={a.ville} className="field" />
        </Champ>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-3">
        <h2 className="section-title sm:col-span-3">Abonnement</h2>
        <Champ label="Formule" htmlFor="formule">
          <select id="formule" name="formule" defaultValue={a.formule} className="field">
            <option>L&apos;Essentiel</option>
            <option>Investisseur</option>
            <option>Professionnel</option>
          </select>
        </Champ>
        <Champ label="Inscrit le" htmlFor="inscritLe">
          <input id="inscritLe" type="date" defaultValue={a.inscritLe} disabled className="field bg-surface" />
        </Champ>
        <Champ label="Fin d'abonnement" htmlFor="finAbonnement">
          <input id="finAbonnement" name="finAbonnement" type="date" defaultValue={a.finAbonnement} className="field" />
        </Champ>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary min-w-40" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
