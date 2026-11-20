import type { Metadata } from "next";
import Image from "next/image";

import { urlSite } from "@/lib/navigation";

import { FormulaireConnexion } from "./FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion" };

export default async function Connexion({ searchParams }: PageProps<"/connexion">) {
  const { retour } = await searchParams;
  return (
    <main className="grid flex-1 place-items-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          <div className="mb-6 flex flex-col items-center gap-2.5">
            <Image src="/img/logo.svg" alt="Vench" width={169} height={36} priority className="h-6 w-auto" />
            <span className="rounded bg-ink px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-white">Back office</span>
          </div>
          <h1 className="mb-5 text-2xl font-bold">Se connecter</h1>
          <FormulaireConnexion retour={typeof retour === "string" ? retour : ""} />
        </div>
        <a href={urlSite} className="mt-4 block text-center text-sm text-muted underline underline-offset-2 hover:text-ink">
          ← Retour au site Vench
        </a>
      </div>
    </main>
  );
}
