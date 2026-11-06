import type { NextRequest } from "next/server";

import { nomTribunal, vendeursParIds, ventesEntre } from "@/lib/donnees";
import { colonnesVentes, csv, reponseCsv } from "@/lib/extraction";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const du = sp.get("du") ?? undefined;
  const au = sp.get("au") ?? undefined;
  const demandees = sp.getAll("champ").filter((c) => c in colonnesVentes);
  const cles = ["id", ...(demandees.length ? demandees : Object.keys(colonnesVentes))];

  const ventes = await ventesEntre(du, au);
  const contexte = { vendeurs: await vendeursParIds(ventes.flatMap((v) => v.vendeurIds)), tribunal: nomTribunal };
  const contenu = csv(
    cles.map((c) => (c === "id" ? "N° vente" : colonnesVentes[c].libelle)),
    ventes.map((v) => cles.map((c) => (c === "id" ? v.id : colonnesVentes[c].valeur(v, contexte)))),
  );
  return reponseCsv(contenu, `ventes_${du ?? "debut"}_${au ?? "fin"}.csv`);
}
