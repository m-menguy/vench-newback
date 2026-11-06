import type { Metadata } from "next";
import Link from "next/link";

import { categorie } from "@/lib/vendeurs";

import { Transfert } from "./Transfert";

export const metadata: Metadata = { title: "Transfert de ventes" };

export default async function PageTransfert({ params }: PageProps<"/vendeurs/[type]/transfert">) {
  const cat = categorie((await params).type);
  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="page-title">Transfert de ventes</h1>
        <Link href={`/vendeurs/${cat.slug}`} className="btn-ghost">
          ← Retour à la liste
        </Link>
      </div>
      <p className="mb-6 text-sm text-ink/70">
        Rattache toutes les ventes d&apos;une fiche ({cat.singulier}) à une autre, par exemple pour fusionner un doublon
        ou une fiche temporaire avec la fiche définitive.
      </p>
      <Transfert />
    </div>
  );
}
