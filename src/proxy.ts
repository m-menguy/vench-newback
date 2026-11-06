import { NextResponse, type NextRequest } from "next/server";

const COOKIE_SESSION = "vench_bo_session";

// Toutes les pages du back office exigent une session, sauf /connexion.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/connexion" || request.cookies.has(COOKIE_SESSION)) return NextResponse.next();
  const url = new URL("/connexion", request.url);
  if (pathname !== "/") url.searchParams.set("retour", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/|img/|favicon.ico|icon.svg).*)"],
};
