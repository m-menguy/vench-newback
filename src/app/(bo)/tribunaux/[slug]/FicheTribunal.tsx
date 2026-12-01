"use client";

import { useActionState } from "react";

import { Champ, Message } from "@/components/ui";
import { regions } from "@/data/referentiel";
import type { Tribunal } from "@/lib/tribunaux";

import { enregistrerTribunal } from "../actions";

export function FicheTribunal({ tribunal: t }: { tribunal: Tribunal }) {
  const [etat, action, enCours] = useActionState(enregistrerTribunal, null);

  return (
    <form action={action} className="max-w-5xl">
      <input type="hidden" name="code" value={t.code} />
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      {etat?.succes && <Message>{etat.succes}</Message>}

      <section className="card p-6">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-brand pb-3">
          <h1 className="section-title">Informations du tribunal</h1>
          {t.annuaire && (
            <a href={t.annuaire} target="_blank" rel="noreferrer" className="text-xs text-muted underline-offset-2 hover:text-brand hover:underline">
              Fiche sur l&apos;annuaire Service-Public ↗
            </a>
          )}
        </div>

        <div className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          <div className="space-y-4">
            <Champ label="Nom *" htmlFor="nom">
              <input id="nom" name="nom" defaultValue={t.nom} required className="field" />
            </Champ>
            <Champ label="Juridiction" htmlFor="juridiction">
              <input id="juridiction" name="juridiction" defaultValue={t.juridiction} list="juridictions" className="field" />
              <datalist id="juridictions">
                <option value="Tribunal judiciaire" />
                <option value="Tribunal de proximité" />
                <option value="Tribunal de première instance" />
              </datalist>
            </Champ>
            <Champ label="Adresse" htmlFor="adresse">
              <textarea id="adresse" name="adresse" defaultValue={t.adresse} rows={3} className="field" />
            </Champ>
            <Champ label="Code postal" htmlFor="codePostal">
              <input id="codePostal" name="codePostal" defaultValue={t.codePostal} inputMode="numeric" maxLength={6} className="field" />
            </Champ>
            <div className="grid grid-cols-[6rem_1fr] gap-4">
              <Champ label="Département" htmlFor="departement">
                <input id="departement" name="departement" defaultValue={t.departement} maxLength={3} className="field" />
              </Champ>
              <Champ label="Nom du département" htmlFor="nomDepartement">
                <input id="nomDepartement" name="nomDepartement" defaultValue={t.nomDepartement} className="field" />
              </Champ>
            </div>
            <Champ label="Région" htmlFor="region">
              <select id="region" name="region" defaultValue={t.region} className="field">
                <option value="">—</option>
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Champ>
          </div>

          <div className="space-y-4">
            <Champ label="Téléphone" htmlFor="telephone">
              <input id="telephone" name="telephone" type="tel" defaultValue={t.telephone} className="field" />
            </Champ>
            <Champ label="Fax" htmlFor="fax">
              <input id="fax" name="fax" type="tel" defaultValue={t.fax} className="field" />
            </Champ>
            <Champ label="Lieu de consultation" htmlFor="lieuConsultation">
              <textarea id="lieuConsultation" name="lieuConsultation" defaultValue={t.lieuConsultation} rows={3} className="field" />
            </Champ>
            <p className="text-xs text-muted">
              Code utilisé par les ventes : <span className="font-mono">{t.code}</span>
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="submit" className="btn-primary" disabled={enCours}>
            {enCours ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </section>
    </form>
  );
}
