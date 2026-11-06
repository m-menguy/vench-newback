"use client";

import { useActionState } from "react";

import { connexion } from "@/app/actions";
import { Champ, Message } from "@/components/ui";

export function FormulaireConnexion({ retour }: { retour: string }) {
  const [etat, action, enCours] = useActionState(connexion, null);
  return (
    <form action={action} className="space-y-4">
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      <input type="hidden" name="retour" value={retour} />
      <Champ label="Identifiant" htmlFor="identifiant">
        <input id="identifiant" name="identifiant" className="field" autoComplete="username" required autoFocus />
      </Champ>
      <Champ label="Mot de passe" htmlFor="motDePasse">
        <input id="motDePasse" name="motDePasse" type="password" className="field" autoComplete="current-password" required />
      </Champ>
      <button type="submit" className="btn-primary w-full" disabled={enCours}>
        {enCours ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
