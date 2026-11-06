"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { deconnexion } from "@/app/actions";
import { navigation } from "@/lib/navigation";

const lien = "text-ink/70 transition-colors hover:text-ink";

export function Header() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const estActif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 pt-3">
      <div className="container-bo">
        <div className="relative rounded-2xl bg-white shadow-[0_14px_34px_-18px_rgb(15_23_42/0.25)] ring-1 ring-brand">
          <div className="flex h-[4.5rem] items-center gap-8 pr-3 pl-6">
            <Link href="/ventes" className="flex shrink-0 items-center gap-4" onClick={() => setOuvert(false)}>
              <Image src="/img/logo.svg" alt="Vench" width={169} height={36} priority className="h-7 w-auto" />
              <span className="h-6 w-px bg-brand" aria-hidden />
              <span className="text-sm font-semibold tracking-wide text-ink uppercase">Back office</span>
            </Link>

            <nav className="hidden flex-1 justify-center lg:flex" aria-label="Navigation principale">
              <ul className="flex items-center gap-8 xl:gap-10">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={estActif(item.href) ? "page" : undefined}
                      className={`relative block py-2 text-sm whitespace-nowrap after:absolute after:-bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-brand after:transition-transform after:duration-300 ${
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
                className={`rounded-xl p-2.5 hover:bg-ink/5 ${estActif("/parametres") ? "text-brand" : lien}`}
              >
                <IconeReglages />
              </Link>
              <form action={deconnexion}>
                <button type="submit" title="Se déconnecter" aria-label="Se déconnecter" className={`rounded-xl p-2.5 hover:bg-ink/5 ${lien}`}>
                  <IconeDeconnexion />
                </button>
              </form>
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

          {ouvert && (
            <nav id="menu-mobile" className="border-t border-ink/10 px-6 pt-2 pb-5 lg:hidden" aria-label="Navigation mobile">
              <ul className="flex flex-col">
                {[...navigation, { href: "/parametres", label: "Paramètres" }].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setOuvert(false)} className={`flex items-center gap-2 py-2.5 ${lien}`}>
                      {item.label}
                      {estActif(item.href) && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
                    </Link>
                  </li>
                ))}
                <li className="mt-3">
                  <form action={deconnexion}>
                    <button type="submit" className="btn-outline">
                      Se déconnecter
                    </button>
                  </form>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>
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
