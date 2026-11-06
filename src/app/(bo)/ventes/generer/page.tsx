import type { Metadata } from "next";

import { GenererIA } from "./GenererIA";

export const metadata: Metadata = { title: "Générer une vente par IA" };

export default function Generer() {
  return (
    <>
      <h1 className="page-title">Générer une vente</h1>
      <p className="mt-2 mb-8 max-w-2xl text-sm text-ink/70">
        Déposez l&apos;annonce (PDF ou image) ou collez son texte : l&apos;IA pré-remplit la saisie de la vente, que vous
        vérifiez avant de l&apos;enregistrer.
      </p>
      <GenererIA />
    </>
  );
}
