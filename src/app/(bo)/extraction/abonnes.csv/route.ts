import type { NextRequest } from "next/server";

import { abonnesInscritsEntre } from "@/lib/donnees";
import { csv, reponseCsv } from "@/lib/extraction";
import { formatDate } from "@/lib/format";

export async function GET(request: NextRequest) {
  const du = request.nextUrl.searchParams.get("du") ?? undefined;
  const au = request.nextUrl.searchParams.get("au") ?? undefined;
  const abonnes = await abonnesInscritsEntre(du, au);
  const contenu = csv(
    ["Civilité", "Nom", "Prénom", "Code postal", "Ville", "E-mail", "Téléphone", "Formule", "Inscrit le", "Fin d'abonnement"],
    abonnes.map((a) => [a.civilite, a.nom, a.prenom, a.codePostal, a.ville, a.email, a.telephone, a.formule, formatDate(a.inscritLe), formatDate(a.finAbonnement)]),
  );
  return reponseCsv(contenu, `abonnes_${du ?? "debut"}_${au ?? "fin"}.csv`);
}
