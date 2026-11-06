import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { abonneParId } from "@/lib/donnees";

import { FicheAbonne } from "./FicheAbonne";

export const metadata: Metadata = { title: "Fiche abonné" };

export default async function Abonne({ params }: PageProps<"/abonnes/[id]">) {
  const { id } = await params;
  const abonne = await abonneParId(Number(id));
  if (!abonne) notFound();
  return <FicheAbonne abonne={abonne} />;
}
