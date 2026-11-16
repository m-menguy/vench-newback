"use client";

import { useActionState, useState } from "react";

import { enregistrerVente, type VendeurTrouve } from "@/app/actions";
import { ChoixVendeur } from "@/components/ChoixVendeur";
import { Champ, Message } from "@/components/ui";
import { typesVendeur, type TypeVendeur, type Vente } from "@/lib/types";

type Props = {
  vente: Vente | null;
  vendeursInitiaux: VendeurTrouve[];
  parIA: boolean;
  tribunaux: { code: string; nom: string }[];
  typesDeBien: string[];
  journaux: string[];
};

export function SaisieVente({ vente, vendeursInitiaux, parIA, tribunaux, typesDeBien, journaux }: Props) {
  const [types, setTypes] = useState<TypeVendeur[]>(() => [...new Set(vendeursInitiaux.map((v) => v.type))]);
  const [etape, setEtape] = useState<1 | 2>(vente ? 2 : 1);

  if (etape === 1) {
    return (
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside className="card flex flex-col items-center gap-4 border-brand/20 bg-brand-soft p-6 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-brand text-2xl font-bold text-white" aria-hidden>
            !
          </span>
          <p className="text-sm leading-relaxed text-ink/80">
            Vench a besoin de quelques informations pour vous proposer une création de vente adaptée à votre situation.
          </p>
        </aside>

        <section className="card p-8">
          <h1 className="page-title">Vous êtes sur le point de saisir une nouvelle vente</h1>
          <p className="mt-2 text-ink/70">
            Sélectionnez les différents <span className="font-semibold text-brand">vendeurs / mandataires</span> de la
            vente.
          </p>
          {parIA && (
            <div className="mt-6">
              <Message type="info">
                Document reçu : le pré-remplissage par l&apos;IA sera disponible une fois le service branché.
              </Message>
            </div>
          )}
          <fieldset className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <legend className="sr-only">Vendeurs / mandataires</legend>
            {typesVendeur.map((t) => {
              const coche = types.includes(t.type);
              return (
                <label
                  key={t.type}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                    coche ? "border-brand bg-brand-soft font-medium" : "border-line hover:border-brand/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={coche}
                    onChange={() => setTypes((l) => (coche ? l.filter((x) => x !== t.type) : [...l, t.type]))}
                    className="size-4"
                  />
                  {t.type}
                </label>
              );
            })}
          </fieldset>
          <div className="mt-8 flex justify-end">
            <button type="button" className="btn-primary min-w-40" disabled={!types.length} onClick={() => setEtape(2)}>
              Continuer
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <FormulaireVente
      vente={vente}
      types={types}
      vendeursInitiaux={vendeursInitiaux}
      tribunaux={tribunaux}
      typesDeBien={typesDeBien}
      journaux={journaux}
      onRetour={() => setEtape(1)}
    />
  );
}

function FormulaireVente({
  vente,
  types,
  vendeursInitiaux,
  tribunaux,
  typesDeBien,
  journaux,
  onRetour,
}: Omit<Props, "parIA"> & { types: TypeVendeur[]; onRetour: () => void }) {
  const [etat, action, enCours] = useActionState(enregistrerVente, null);
  const [vendeurs, setVendeurs] = useState<VendeurTrouve[]>(vendeursInitiaux);
  const v = vente;

  return (
    <form action={action} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="page-title">{v ? `Modifier la vente n° ${v.id}` : "Nouvelle vente"}</h1>
        <button type="button" onClick={onRetour} className="btn-ghost">
          ← Modifier les types de vendeurs
        </button>
      </div>
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      {v && <input type="hidden" name="id" value={v.id} />}

      <section className="card p-6">
        <h2 className="section-title mb-5">Vendeurs / mandataires</h2>
        <div className="space-y-6">
          {types.map((type) => (
            <div key={type}>
              <p className="mb-2 text-sm font-semibold">{type}</p>
              <ul className="mb-3 flex flex-wrap gap-2">
                {vendeurs
                  .filter((x) => x.type === type)
                  .map((x) => (
                    <li key={x.id} className="flex items-center gap-2 rounded-full bg-brand-soft py-1.5 pr-2 pl-4 text-sm">
                      <input type="hidden" name="vendeurs" value={x.id} />
                      {x.nom}
                      <button
                        type="button"
                        aria-label={`Retirer ${x.nom}`}
                        onClick={() => setVendeurs((l) => l.filter((y) => y.id !== x.id))}
                        className="grid size-6 place-items-center rounded-full text-ink/60 hover:bg-white hover:text-ink"
                      >
                        ×
                      </button>
                    </li>
                  ))}
              </ul>
              <ChoixVendeur
                type={type}
                exclus={vendeurs.map((x) => x.id)}
                onChoisir={(x) => setVendeurs((l) => [...l, x])}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="section-title mb-5">Bien</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Champ label="Titre *" htmlFor="titre" className="sm:col-span-2">
            <input id="titre" name="titre" defaultValue={v?.titre} className="field" placeholder="UN APPARTEMENT de 3 pièces" />
          </Champ>
          <Champ label="Type de bien" htmlFor="typeBien">
            <select id="typeBien" name="typeBien" defaultValue={v?.typeBien} className="field">
              {typesDeBien.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Champ>
          <Champ label="Surface (m²)" htmlFor="surface">
            <input id="surface" name="surface" type="number" step="0.01" min="0" defaultValue={v?.surface} className="field" />
          </Champ>
          <Champ label="Description" htmlFor="description" className="sm:col-span-2 lg:col-span-4">
            <textarea id="description" name="description" rows={4} defaultValue={v?.description} className="field resize-y" />
          </Champ>
          <Champ label="Adresse" htmlFor="adresse" className="sm:col-span-2">
            <input id="adresse" name="adresse" defaultValue={v?.adresse} className="field" />
          </Champ>
          <Champ label="Code postal *" htmlFor="codePostal">
            <input id="codePostal" name="codePostal" defaultValue={v?.codePostal} inputMode="numeric" maxLength={5} className="field" />
          </Champ>
          <Champ label="Ville *" htmlFor="ville">
            <input id="ville" name="ville" defaultValue={v?.ville} className="field" />
          </Champ>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="section-title mb-5">Audience</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Champ label="Tribunal *" htmlFor="tribunal" className="sm:col-span-2">
            <select id="tribunal" name="tribunal" defaultValue={v?.tribunalCode ?? ""} className="field">
              <option value="">Choisir un tribunal…</option>
              {tribunaux.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.nom}
                </option>
              ))}
            </select>
          </Champ>
          <Champ label="Lieu de la vente" htmlFor="lieuVente" className="sm:col-span-2">
            <input id="lieuVente" name="lieuVente" defaultValue={v?.lieuVente} className="field" placeholder="Salle des criées" />
          </Champ>
          <Champ label="Date de vente *" htmlFor="dateVente">
            <input id="dateVente" name="dateVente" type="date" defaultValue={v?.dateVente} className="field" />
          </Champ>
          <Champ label="Heure" htmlFor="heureVente">
            <input id="heureVente" name="heureVente" type="time" defaultValue={v?.heureVente ?? "14:00"} className="field" />
          </Champ>
          <Champ label="Mise à prix (€) *" htmlFor="miseAPrix">
            <input id="miseAPrix" name="miseAPrix" type="number" min="0" step="1" defaultValue={v?.miseAPrix} className="field" />
          </Champ>
          <Champ label="Journal d'annonces" htmlFor="journal">
            <select id="journal" name="journal" defaultValue={v?.journal ?? ""} className="field">
              <option value="">Aucun journal</option>
              {journaux.map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </Champ>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="section-title mb-5">Documents</h2>
        {v && v.documents.length > 0 && (
          <ul className="mb-4 space-y-1 text-sm">
            {v.documents.map((d) => (
              <li key={d} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                {d}
              </li>
            ))}
          </ul>
        )}
        <input
          type="file"
          name="documents"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          className="text-sm file:mr-4 file:cursor-pointer file:rounded-md file:border file:border-brand file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand hover:file:bg-brand hover:file:text-white"
        />
      </section>

      <div className="flex justify-end gap-3">
        <button type="submit" className="btn-primary min-w-40" disabled={enCours}>
          {enCours ? "Enregistrement…" : v ? "Enregistrer les modifications" : "Enregistrer la vente"}
        </button>
      </div>
    </form>
  );
}
