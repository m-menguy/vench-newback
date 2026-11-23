import { articlesPublics, listerCategories } from "@/lib/blog/donnees";
import { categoriePublique } from "@/lib/blog/integration";

// GET /api/public/blog/categories : catégories dans l'ordre défini au back office, avec le nombre d'articles publiés.
export async function GET() {
  const [categories, articles] = await Promise.all([listerCategories(), articlesPublics()]);
  return Response.json(
    {
      categories: categories.map((c) => ({ ...categoriePublique(c), articles: articles.filter((a) => a.categorie === c.slug).length })),
    },
    { headers: { "cache-control": "public, max-age=60, stale-while-revalidate=600" } },
  );
}
