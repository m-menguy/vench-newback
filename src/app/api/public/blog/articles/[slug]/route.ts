import type { NextRequest } from "next/server";

import { articleParSlug, articlesPublics, listerCategories } from "@/lib/blog/donnees";
import { requeteAutorisee, versPublic } from "@/lib/blog/integration";
import { etatArticle } from "@/lib/blog/types";

// GET /api/public/blog/articles/<slug>[?apercu=1]
// Renvoie l'article publié et jusqu'à 3 articles liés (même catégorie).
// Avec apercu=1 et la clé d'API (Authorization: Bearer <CMS_SECRET>), renvoie aussi les brouillons et articles programmés.

export async function GET(request: NextRequest, ctx: RouteContext<"/api/public/blog/articles/[slug]">) {
  const { slug } = await ctx.params;
  const apercu = request.nextUrl.searchParams.get("apercu") === "1";
  if (apercu && !requeteAutorisee(request)) return Response.json({ erreur: "Clé d'API invalide." }, { status: 401 });

  const [article, categories] = await Promise.all([articleParSlug(slug), listerCategories()]);
  if (!article || (!apercu && etatArticle(article) !== "publie")) return Response.json({ erreur: "Article introuvable." }, { status: 404 });

  const lies = (await articlesPublics())
    .filter((a) => a.slug !== article.slug && a.categorie === article.categorie)
    .slice(0, 3)
    .map((a) => ({ ...versPublic(a, categories), contenuHtml: undefined }));

  return Response.json(
    { article: versPublic(article, categories), lies },
    { headers: { "cache-control": apercu ? "private, no-store" : "public, max-age=60, stale-while-revalidate=600" } },
  );
}
