import { notFound } from "next/navigation";

import { typesVendeur } from "@/lib/types";

/** Catégorie de vendeur à partir du segment d'URL, 404 sinon */
export function categorie(slug: string) {
  return typesVendeur.find((t) => t.slug === slug) ?? notFound();
}
