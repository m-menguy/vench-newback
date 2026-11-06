import type { Metadata } from "next";

import { categorie } from "@/lib/vendeurs";

import { FicheVendeur } from "../FicheVendeur";

export const metadata: Metadata = { title: "Nouvelle fiche" };

export default async function Nouveau({ params }: PageProps<"/vendeurs/[type]/nouveau">) {
  const cat = categorie((await params).type);
  return <FicheVendeur slug={cat.slug} libelle={cat.type} vendeur={null} />;
}
