import type { Metadata } from "next";

import { Mediatheque } from "@/components/blog/Mediatheque";
import { EntetePage } from "@/components/ui";
import { listerMedias } from "@/lib/blog/donnees";

export const metadata: Metadata = { title: "Médiathèque" };

export default async function PageMediatheque() {
  const medias = await listerMedias();
  return (
    <>
      <EntetePage titre="Médiathèque" />
      <p className="-mt-3 mb-6 max-w-2xl text-sm text-muted">
        Images des articles du blog. Renseignez un texte alternatif pour chaque image : il est lu par les lecteurs d&apos;écran et pris en compte par les moteurs de recherche.
      </p>
      <Mediatheque medias={medias} />
    </>
  );
}
