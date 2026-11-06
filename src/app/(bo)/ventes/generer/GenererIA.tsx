"use client";

import { useActionState } from "react";

import { genererVenteIA } from "@/app/actions";
import { DepotFichier } from "@/components/DepotFichier";
import { Message } from "@/components/ui";

export function GenererIA() {
  const [etat, action, enCours] = useActionState(genererVenteIA, null);
  return (
    <form action={action}>
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <section className="card p-6">
          <h2 className="section-title mb-4">Document</h2>
          <DepotFichier />
        </section>
        <section className="card flex flex-col p-6">
          <h2 className="section-title mb-4">Ou texte de l&apos;annonce</h2>
          <textarea
            name="texte"
            aria-label="Texte de l'annonce"
            placeholder="Collez ici le texte de l'annonce pour une saisie automatique par l'IA…"
            className="field min-h-52 flex-1 resize-y"
          />
        </section>
      </div>
      <div className="mt-6 flex justify-end">
        <button type="submit" className="btn-primary min-w-40" disabled={enCours}>
          {enCours ? "Analyse en cours…" : "Générer la vente"}
        </button>
      </div>
    </form>
  );
}
