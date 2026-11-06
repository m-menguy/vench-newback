import type { Metadata } from "next";

import { Anonymisation } from "./Anonymisation";

export const metadata: Metadata = { title: "Anonymisation de documents" };

export default function PageAnonymisation() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="page-title">Anonymiser vos documents</h1>
      <p className="mt-2 mb-8 text-sm text-ink/70">
        Les noms, adresses et coordonnées des personnes physiques sont masqués avant la mise en ligne du document.
      </p>
      <Anonymisation />
    </div>
  );
}
