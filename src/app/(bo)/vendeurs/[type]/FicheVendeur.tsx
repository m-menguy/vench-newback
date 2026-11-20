"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { enregistrerVendeur } from "@/app/actions";
import { Champ, Message } from "@/components/ui";
import { departementDuCodePostal, tribunaux } from "@/data/referentiel";
import type { Vendeur } from "@/lib/types";

import { LogoVendeur } from "./LogoVendeur";

export function FicheVendeur({ slug, libelle, vendeur: v }: { slug: string; libelle: string; vendeur: Vendeur | null }) {
  const [etat, action, enCours] = useActionState(enregistrerVendeur, null);
  const [codePostal, setCodePostal] = useState(v?.codePostal ?? "");
  const departement = departementDuCodePostal(codePostal);
  const retour = v ? `/vendeurs/${slug}/${v.id}` : `/vendeurs/${slug}`;
  const titre = v ? [v.titre, v.nomFamille].filter(Boolean).join(" ") || v.nom : `Nouvelle fiche – ${libelle}`;

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <input type="hidden" name="slug" value={slug} />
      {v && <input type="hidden" name="id" value={v.id} />}

      <aside className="space-y-5">
        <Link href={retour} className="btn-ghost -ml-3">
          ← {v ? "Retour à la fiche" : "Retour à la liste"}
        </Link>
        <h1 className="page-title">{titre}</h1>
        <div className="space-y-3 text-sm text-ink/80">
          <p>Modifier les informations de la fiche contact du vendeur.</p>
          <p>Le mot de passe et l&apos;e-mail peuvent être directement modifiés par l&apos;utilisateur.</p>
        </div>
        <LogoVendeur />
        <button type="submit" className="btn-outline hidden lg:inline-flex" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Modifier"}
        </button>
      </aside>

      <div className="max-w-3xl space-y-6">
        {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}

        <section className="card grid gap-4 p-6 sm:grid-cols-6">
          <h2 className="section-title sm:col-span-6">Informations personnelles</h2>
          <Champ label="Titre" htmlFor="titre" className="sm:col-span-3">
            <input id="titre" name="titre" defaultValue={v?.titre} list="titres" className="field" />
            <datalist id="titres">
              <option value="Maître" />
              <option value="Monsieur" />
              <option value="Madame" />
            </datalist>
          </Champ>
          <Champ label="Qualité" htmlFor="qualite" className="sm:col-span-3">
            <input id="qualite" name="qualite" defaultValue={v?.qualite} placeholder="Avocat au Barreau de…" className="field" />
          </Champ>
          <Champ label="Prénom" htmlFor="prenom" className="sm:col-span-3">
            <input id="prenom" name="prenom" defaultValue={v?.prenom} className="field" />
          </Champ>
          <Champ label="Nom" htmlFor="nomFamille" className="sm:col-span-3">
            <input id="nomFamille" name="nomFamille" defaultValue={v?.nomFamille} className="field" />
          </Champ>
          <Champ label="Téléphone" htmlFor="telephone" className="sm:col-span-3">
            <input id="telephone" name="telephone" type="tel" defaultValue={v?.telephone} className="field" />
          </Champ>
          <Champ label="Fax" htmlFor="fax" className="sm:col-span-3">
            <input id="fax" name="fax" type="tel" defaultValue={v?.fax} className="field" />
          </Champ>
          <Champ label="E-mail" htmlFor="email" className="sm:col-span-6">
            <input id="email" name="email" type="email" defaultValue={v?.email} className="field" />
          </Champ>
        </section>

        <section className="card grid gap-4 p-6 sm:grid-cols-6">
          <h2 className="section-title sm:col-span-6">Cabinet</h2>
          <Champ label="Inscription au Tribunal Judiciaire de" htmlFor="tribunalCode" className="sm:col-span-4">
            <select id="tribunalCode" name="tribunalCode" defaultValue={v?.tribunalCode ?? ""} className="field">
              <option value="">—</option>
              {tribunaux.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.nom}
                </option>
              ))}
            </select>
          </Champ>
          <Champ label="Nom du cabinet" htmlFor="cabinet" className="sm:col-span-6">
            <input id="cabinet" name="cabinet" defaultValue={v?.cabinet} className="field" />
          </Champ>
          <Champ label="Adresse" htmlFor="adresse" className="sm:col-span-6">
            <textarea id="adresse" name="adresse" defaultValue={v?.adresse} rows={3} className="field" />
          </Champ>
          <Champ label="Code postal" htmlFor="codePostal" className="sm:col-span-2">
            <input
              id="codePostal"
              name="codePostal"
              value={codePostal}
              onChange={(e) => setCodePostal(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              maxLength={5}
              className="field"
            />
          </Champ>
          <Champ label="Ville *" htmlFor="ville" className="sm:col-span-4">
            <input id="ville" name="ville" defaultValue={v?.ville} className="field" />
          </Champ>
          <Champ label="Département" htmlFor="departement" className="sm:col-span-6">
            <input
              id="departement"
              value={departement ? `${departement.nom.toUpperCase()} (${departement.code})` : ""}
              placeholder="Déduit du code postal"
              readOnly
              tabIndex={-1}
              className="field bg-surface"
            />
          </Champ>
          <Champ label="Site Internet" htmlFor="siteWeb" className="sm:col-span-6">
            <input id="siteWeb" name="siteWeb" type="url" defaultValue={v?.siteWeb} placeholder="https://" className="field" />
          </Champ>
        </section>

        <section className="card grid gap-4 p-6 sm:grid-cols-6">
          <h2 className="section-title sm:col-span-6">Autres informations</h2>
          <Champ label="Observations" htmlFor="observations" className="sm:col-span-6">
            <textarea id="observations" name="observations" defaultValue={v?.observations} rows={6} className="field" />
          </Champ>
          <Champ label="Fiche temporaire" htmlFor="temporaire" className="sm:col-span-2">
            <select id="temporaire" name="temporaire" defaultValue={v?.temporaire ? "oui" : "non"} className="field">
              <option value="non">Non</option>
              <option value="oui">Oui</option>
            </select>
          </Champ>
        </section>

        <section className="card space-y-3 p-6">
          <h2 className="section-title">Widget</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="widget" defaultChecked={v?.widget} className="size-4" />
            Activé
          </label>
        </section>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary min-w-40" disabled={enCours}>
            {enCours ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </form>
  );
}
