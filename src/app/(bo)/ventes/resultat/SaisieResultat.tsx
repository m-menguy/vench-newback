"use client";

import { useActionState, useState } from "react";

import { enregistrerResultat, type VendeurTrouve } from "@/app/actions";
import { ChoixVendeur } from "@/components/ChoixVendeur";
import { Champ, Message, th, td } from "@/components/ui";
import { formatPrix } from "@/lib/format";
import { resultatsVente, type ResultatVente } from "@/lib/types";

type Ligne = {
  id: number;
  lieu: string;
  bien: string;
  adresse: string;
  miseAPrix: number;
  resultat?: ResultatVente;
  prixAdjudication?: number;
  adjudicataire?: VendeurTrouve;
  vendeur: string;
};

export function SaisieResultat({ ventes }: { ventes: Ligne[] }) {
  const [etat, action, enCours] = useActionState(enregistrerResultat, null);
  const [choix, setChoix] = useState<Ligne | null>(null);
  const [resultat, setResultat] = useState<ResultatVente>("Vente adjugée à");
  const [avocat, setAvocat] = useState<VendeurTrouve | null>(null);

  const choisir = (v: Ligne) => {
    setChoix(v);
    setResultat(v.resultat ?? "Vente adjugée à");
    setAvocat(v.adjudicataire ?? null);
  };
  const adjugee = resultat === "Vente adjugée à";

  return (
    <form action={action} className="space-y-6">
      <section className="card p-6">
        <h2 className="section-title mb-4">
          <span className="mr-2 text-brand">2.</span>Choix de la vente
        </h2>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface">
              <tr>
                <th className="w-10" />
                <th className={th}>Lieu de vente</th>
                <th className={th}>Bien</th>
                <th className={th}>Adresse</th>
                <th className={`${th} text-right`}>Mise à prix</th>
                <th className={th}>Résultat</th>
                <th className={th}>Vendeur</th>
              </tr>
            </thead>
            <tbody>
              {ventes.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    Aucune vente à cette date.
                  </td>
                </tr>
              )}
              {ventes.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => choisir(v)}
                  className={`cursor-pointer border-t border-line ${choix?.id === v.id ? "bg-brand-soft" : "hover:bg-surface"}`}
                >
                  <td className="pl-4">
                    <input type="radio" name="venteId" value={v.id} checked={choix?.id === v.id} onChange={() => choisir(v)} aria-label={`Vente ${v.id}`} />
                  </td>
                  <td className={td}>{v.lieu}</td>
                  <td className={td}>{v.bien}</td>
                  <td className={`${td} text-ink/70`}>{v.adresse}</td>
                  <td className={`${td} text-right whitespace-nowrap`}>{formatPrix(v.miseAPrix)}</td>
                  <td className={td}>
                    {v.resultat ? (
                      <span className="rounded-full bg-surface px-2.5 py-1 text-xs whitespace-nowrap">
                        {v.resultat === "Vente adjugée à" ? `Adjugée ${formatPrix(v.prixAdjudication)}` : v.resultat}
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className={`${td} text-ink/70`}>{v.vendeur}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {choix && (
        <>
          <section className="card p-6">
            <h2 className="section-title mb-4">
              <span className="mr-2 text-brand">3.</span>Saisie du résultat
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
              <Champ label="Choix du résultat" htmlFor="resultat">
                <select id="resultat" name="resultat" value={resultat} onChange={(e) => setResultat(e.target.value as ResultatVente)} className="field">
                  {resultatsVente.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Champ>
              {adjugee && (
                <Champ label="Prix de vente (€)" htmlFor="prix">
                  <input id="prix" name="prix" key={choix.id} type="number" min="0" step="1" defaultValue={choix.prixAdjudication} className="field" />
                </Champ>
              )}
            </div>
          </section>

          {adjugee && (
            <section className="card p-6">
              <h2 className="section-title mb-4">
                <span className="mr-2 text-brand">4.</span>Avocat adjudicataire
              </h2>
              {avocat ? (
                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-brand-soft px-4 py-3 text-sm">
                  <input type="hidden" name="avocatId" value={avocat.id} />
                  <span className="font-medium">{avocat.nom}</span>
                  {avocat.telephone && <span className="text-ink/60">{avocat.telephone}</span>}
                  <button type="button" onClick={() => setAvocat(null)} className="ml-auto text-sm text-brand hover:underline">
                    Changer
                  </button>
                </div>
              ) : (
                <ChoixVendeur type="Avocat" avecTelephone onChoisir={setAvocat} />
              )}
            </section>
          )}

          {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
          {etat?.succes && <Message>{etat.succes}</Message>}
          <div className="flex justify-end">
            <button type="submit" className="btn-primary min-w-40" disabled={enCours}>
              {enCours ? "Enregistrement…" : "Enregistrer le résultat"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
