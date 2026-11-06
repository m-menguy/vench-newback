"use client";

import { useState, useTransition } from "react";

import { chercherVendeurs, type VendeurTrouve } from "@/app/actions";
import { IconeRecherche } from "@/components/ui";
import type { TypeVendeur } from "@/lib/types";

/** Recherche d'un vendeur d'un type donné (nom et/ou téléphone) et sélection dans la liste des résultats. */
export function ChoixVendeur({
  type,
  avecTelephone = false,
  onChoisir,
  exclus = [],
}: {
  type: TypeVendeur;
  avecTelephone?: boolean;
  onChoisir: (v: VendeurTrouve) => void;
  exclus?: number[];
}) {
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [resultats, setResultats] = useState<VendeurTrouve[] | null>(null);
  const [enCours, demarrer] = useTransition();

  const rechercher = () => demarrer(async () => setResultats(await chercherVendeurs(type, nom, telephone)));
  const surEntree = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      rechercher();
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <input
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          onKeyDown={surEntree}
          placeholder="Nom…"
          aria-label={`Nom (${type})`}
          className="field max-w-xs flex-1"
        />
        {avecTelephone && (
          <input
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            onKeyDown={surEntree}
            placeholder="ou téléphone…"
            aria-label="Téléphone"
            className="field max-w-48 flex-1"
          />
        )}
        <button type="button" onClick={rechercher} className="btn-outline" disabled={enCours}>
          <IconeRecherche />
          {enCours ? "Recherche…" : "Rechercher"}
        </button>
      </div>
      {resultats && (
        <div className="mt-3 max-h-64 overflow-auto rounded-xl border border-line bg-white">
          {resultats.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">Aucun résultat.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-ink/60 uppercase">Nom</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-ink/60 uppercase">Adresse</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-ink/60 uppercase">Téléphone</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {resultats.map((v) => (
                  <tr key={v.id} className="border-t border-line">
                    <td className="px-4 py-2">{v.nom}</td>
                    <td className="px-4 py-2 text-ink/70">{v.adresse}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-ink/70">{v.telephone}</td>
                    <td className="px-4 py-2 text-right">
                      <button
                        type="button"
                        disabled={exclus.includes(v.id)}
                        onClick={() => {
                          onChoisir(v);
                          setResultats(null);
                        }}
                        className="text-sm font-medium text-brand hover:underline disabled:text-muted disabled:no-underline"
                      >
                        {exclus.includes(v.id) ? "Choisi" : "Choisir"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
