import type { Metadata } from "next";

import { listerCategories, listerMedias } from "@/lib/blog/donnees";
import { urlSite } from "@/lib/navigation";

import { Editeur } from "../Editeur";

export const metadata: Metadata = { title: "Nouvel article" };

export default async function NouvelArticle() {
  const [categories, medias] = await Promise.all([listerCategories(), listerMedias()]);
  return <Editeur article={null} categories={categories} medias={medias} urlSite={urlSite} nbRevisions={0} />;
}
