import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { articleParId, listerCategories, listerMedias, revisionsArticle } from "@/lib/blog/donnees";
import { lienApercu, lienPublic } from "@/lib/blog/integration";
import { urlSite } from "@/lib/navigation";

import { Editeur } from "../Editeur";
import { MessagesBlog } from "../Messages";

export async function generateMetadata({ params }: PageProps<"/blog/[id]">): Promise<Metadata> {
  const article = await articleParId((await params).id);
  return { title: article ? `Modifier « ${article.titre} »` : "Article introuvable" };
}

export default async function ModifierArticle({ params, searchParams }: PageProps<"/blog/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const [article, categories, medias, revisions] = await Promise.all([articleParId(id), listerCategories(), listerMedias(), revisionsArticle(id)]);
  if (!article) notFound();

  return (
    <>
      <MessagesBlog ok={sp.ok} synchro={sp.synchro} />
      <Editeur
        // Après un enregistrement, l'éditeur repart de la version enregistrée
        key={article.modifieLe}
        article={article}
        categories={categories}
        medias={medias}
        urlSite={urlSite}
        lienApercu={lienApercu(article.slug)}
        lienPublic={lienPublic(article.slug)}
        nbRevisions={revisions.length}
      />
    </>
  );
}
