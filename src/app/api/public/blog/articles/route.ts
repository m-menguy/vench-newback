import type { NextRequest } from "next/server";

import { articlesPublics, listerCategories } from "@/lib/blog/donnees";
import { requeteAutorisee, versPublic } from "@/lib/blog/integration";

// API publique du blog, lue par le site (vench-newfront).
// GET /api/public/blog/articles?categorie=<slug ou libellé>&limite=<n>&contenu=1
// Ne renvoie que les articles publiés (date de publication passée), du plus récent au plus ancien.
// Le corps des articles n'est inclus qu'avec contenu=1.

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const [articles, categories] = await Promise.all([articlesPublics(), listerCategories()]);
  const categorie = sp.get("categorie");
  const cat = categorie ? categories.find((c) => c.slug === categorie || c.libelle === categorie) : undefined;
  if (categorie && !cat) return Response.json({ articles: [], total: 0 });

  const filtres = cat ? articles.filter((a) => a.categorie === cat.slug) : articles;
  const limite = Number(sp.get("limite")) || undefined;
  const avecContenu = sp.get("contenu") === "1";

  const liste = filtres.slice(0, limite).map((a) => {
    const { contenuHtml, ...reste } = versPublic(a, categories);
    return avecContenu ? { ...reste, contenuHtml } : reste;
  });
  return Response.json(
    { articles: liste, total: filtres.length },
    { headers: { "cache-control": requeteAutorisee(request) ? "private, no-store" : "public, max-age=60, stale-while-revalidate=600" } },
  );
}
