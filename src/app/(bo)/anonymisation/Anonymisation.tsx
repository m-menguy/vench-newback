"use client";

import { useActionState, useState } from "react";

import { anonymiserDocument } from "@/app/actions";
import { DepotFichier } from "@/components/DepotFichier";
import { Message } from "@/components/ui";

export function Anonymisation() {
  const [etat, action, enCours] = useActionState(anonymiserDocument, null);
  const [fichier, setFichier] = useState<File | null>(null);
  return (
    <form action={action} className="card p-6">
      {etat?.erreur && <Message type="erreur">{etat.erreur}</Message>}
      {etat?.succes && <Message>{etat.succes}</Message>}
      <DepotFichier onChange={setFichier} />
      <div className="mt-6 flex justify-end">
        <button type="submit" className="btn-primary min-w-40" disabled={!fichier || enCours}>
          {enCours ? "Anonymisation…" : "Anonymiser"}
        </button>
      </div>
    </form>
  );
}
