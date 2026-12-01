import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { listerTribunaux, slugTribunal, tribunalParSlug } from "@/lib/tribunaux";

import { ChoixTribunal } from "./ChoixTribunal";
import { FicheTribunal } from "./FicheTribunal";

export async function generateMetadata({ params }: PageProps<"/tribunaux/[slug]">): Promise<Metadata> {
  const t = await tribunalParSlug((await params).slug);
  return { title: t ? `Tribunal – ${t.nom}` : "Tribunal" };
}

export default async function PageTribunal({ params }: PageProps<"/tribunaux/[slug]">) {
  const slug = (await params).slug;
  const [tribunal, tous] = await Promise.all([tribunalParSlug(slug), listerTribunaux()]);
  if (!tribunal) notFound();

  return (
    <>
      <Link href="/tribunaux" className="btn-ghost -ml-3 mb-4">
        ← Retour à la liste
      </Link>
      <ChoixTribunal actuel={slug} options={tous.map((t) => ({ slug: slugTribunal(t), nom: t.nom }))} />
      {/* key : formulaire réinitialisé quand on change de tribunal */}
      <FicheTribunal key={tribunal.code} tribunal={tribunal} />
    </>
  );
}
