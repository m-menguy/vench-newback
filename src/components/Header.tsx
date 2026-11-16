"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { deconnexion } from "@/app/actions";
import { navigation, urlSite } from "@/lib/navigation";

const lien = "text-ink/70 transition-colors hover:text-ink";

/** Bouton de sortie vers le site public */
function RetourSite({ className = "" }: { className?: string }) {
  return (
    <a
      href={urlSite}
      className={`inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:border-brand hover:text-brand ${className}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand" aria-hidden>
        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </svg>
      Retour au site
    </a>
  );
}

export function Header() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const estActif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white">
      <div className="container-bo">
        <div className="flex h-16 items-center gap-8">
          <Link href="/ventes" className="flex shrink-0 items-center gap-3" onClick={() => setOuvert(false)}>
            <Image src="/img/logo.svg" alt="Vench" width={169} height={36} priority className="h-6 w-auto" />
            <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white">Back office</span>
          </Link>

          <nav className="hidden flex-1 lg:block" aria-label="Navigation principale">
            <ul className="flex items-center gap-6 xl:gap-8">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={estActif(item.href) ? "page" : undefined}
                    className={`relative block py-2 text-sm whitespace-nowrap after:absolute after:-bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-brand ${
                      estActif(item.href) ? "font-medium text-ink after:scale-100" : `${lien} after:scale-0`
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-1 lg:flex">
            <Link
              href="/parametres"
              title="Paramètres"
              aria-label="Paramètres"
              aria-current={estActif("/parametres") ? "page" : undefined}
              className={`rounded-md p-2 hover:bg-ink/5 ${estActif("/parametres") ? "text-brand" : lien}`}
            >
              <IconeReglages />
            </Link>
            <form action={deconnexion}>
              <button type="submit" title="Se déconnecter" aria-label="Se déconnecter" className={`rounded-md p-2 hover:bg-ink/5 ${lien}`}>
                <IconeDeconnexion />
              </button>
            </form>
            <RetourSite className="ml-2" />
          </div>

          <button
            type="button"
            className="ml-auto rounded-md p-2 text-ink lg:hidden"
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOuvert((o) => !o)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              {ouvert ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {ouvert && (
        <nav id="menu-mobile" className="border-t border-line/70 lg:hidden" aria-label="Navigation mobile">
          <ul className="container-bo flex flex-col pt-2 pb-5">
            {[...navigation, { href: "/parametres", label: "Paramètres" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOuvert(false)} className={`flex items-center gap-2 py-2.5 ${lien}`}>
                  {item.label}
                  {estActif(item.href) && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
                </Link>
              </li>
            ))}
            <li className="mt-3 flex flex-wrap gap-2">
              <RetourSite />
              <form action={deconnexion}>
                <button type="submit" className="rounded-md border border-line px-3 py-2 text-sm font-medium text-ink/70 hover:text-ink">
                  Se déconnecter
                </button>
              </form>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

function IconeReglages() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconeDeconnexion() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
      <path d="M12 2v10" />
      <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
    </svg>
  );
}
