import type { Metadata } from "next";
import Image from "next/image";

import { FormulaireConnexion } from "./FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion" };

export default async function Connexion({ searchParams }: PageProps<"/connexion">) {
  const { retour } = await searchParams;
  return (
    <main className="grid flex-1 place-items-center px-4 py-16">
      <div className="card w-full max-w-sm p-8 ring-brand">
        <div className="mb-8 flex items-center gap-4">
          <Image src="/img/logo.svg" alt="Vench" width={169} height={36} priority className="h-7 w-auto" />
          <span className="h-6 w-px bg-brand" aria-hidden />
          <span className="text-sm font-semibold tracking-wide uppercase">Back office</span>
        </div>
        <FormulaireConnexion retour={typeof retour === "string" ? retour : ""} />
      </div>
    </main>
  );
}
