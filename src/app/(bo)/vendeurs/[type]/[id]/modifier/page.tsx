import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { vendeurParId } from "@/lib/donnees";
import { categorie } from "@/lib/vendeurs";

import { FicheVendeur } from "../../FicheVendeur";

export const metadata: Metadata = { title: "Modifier la fiche vendeur" };

export default async function Modifier({ params }: PageProps<"/vendeurs/[type]/[id]/modifier">) {
  const { type, id } = await params;
  const cat = categorie(type);
  const vendeur = await vendeurParId(Number(id));
  if (!vendeur || vendeur.type !== cat.type) notFound();
  return <FicheVendeur slug={cat.slug} libelle={cat.type} vendeur={vendeur} />;
}
