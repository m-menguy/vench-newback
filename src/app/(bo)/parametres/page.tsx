import type { Metadata } from "next";

import { journaux } from "@/data/demo";
import { tribunaux } from "@/data/referentiel";
import { utilisateurConnecte } from "@/lib/session";

export const metadata: Metadata = { title: "Paramètres" };

export default async function Parametres() {
  const utilisateur = await utilisateurConnecte();
  return (
    <>
      <h1 className="page-title mb-8">Paramètres</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6">
          <h2 className="section-title mb-3">Compte</h2>
          <p className="text-sm text-ink/70">
            Connecté en tant que <span className="font-semibold text-ink">{utilisateur}</span>.
          </p>
        </section>
        <section className="card p-6">
          <h2 className="section-title mb-3">Journaux d&apos;annonces légales</h2>
          <ul className="space-y-1.5 text-sm">
            {journaux.map((j) => (
              <li key={j} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                {j}
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="section-title mb-3">Tribunaux judiciaires</h2>
          <p className="text-sm text-ink/70">{tribunaux.length} tribunaux dans le référentiel.</p>
        </section>
      </div>
    </>
  );
}
