"use client";

import { useActionState } from "react";

import { transfererVentes } from "@/app/actions";
import { Champ, Message } from "@/components/ui";

export function Transfert() {
  const [etat, action, enCours] = useActionState(transfererVentes, null);
  return (
    <form action={action} className="card space-y-4 p-6">
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      {etat?.succes && <Message>{etat.succes}</Message>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="N° de la fiche source" htmlFor="source">
          <input id="source" name="source" inputMode="numeric" className="field" placeholder="ex. 1250" />
        </Champ>
        <Champ label="N° de la fiche cible" htmlFor="cible">
          <input id="cible" name="cible" inputMode="numeric" className="field" placeholder="ex. 18" />
        </Champ>
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={enCours}>
          {enCours ? "Transfert…" : "Transférer les ventes"}
        </button>
      </div>
    </form>
  );
}
