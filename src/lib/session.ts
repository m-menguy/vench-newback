import "server-only";

import { cookies } from "next/headers";

// TODO : brancher la vraie authentification (SSO / API). En attendant, la session est un simple cookie
// posé par /connexion. Mot de passe : variable BACKOFFICE_MOT_DE_PASSE (« demo » en développement si absente).

export const COOKIE_SESSION = "vench_bo_session";

export async function utilisateurConnecte() {
  return (await cookies()).get(COOKIE_SESSION)?.value ?? null;
}

export function motDePasseValide(motDePasse: string) {
  const attendu = process.env.BACKOFFICE_MOT_DE_PASSE ?? (process.env.NODE_ENV === "development" ? "demo" : undefined);
  return !!attendu && motDePasse === attendu;
}
