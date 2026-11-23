import { readFile } from "node:fs/promises";
import path from "node:path";

import { FICHIER_MEDIA_VALIDE } from "@/lib/blog/donnees";
import { DOSSIER_MEDIAS } from "@/lib/blog/stockage";

// GET /api/public/medias/<fichier> (aussi servi en /medias/<fichier>, voir next.config.ts).
// Les noms de fichiers sont uniques et jamais réécrits : mise en cache longue.
export async function GET(_: Request, ctx: RouteContext<"/api/public/medias/[fichier]">) {
  const { fichier } = await ctx.params;
  if (!FICHIER_MEDIA_VALIDE.test(fichier)) return new Response("Introuvable", { status: 404 });
  try {
    const contenu = await readFile(path.join(DOSSIER_MEDIAS, fichier));
    return new Response(new Uint8Array(contenu), {
      headers: {
        "content-type": fichier.endsWith(".gif") ? "image/gif" : "image/webp",
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
