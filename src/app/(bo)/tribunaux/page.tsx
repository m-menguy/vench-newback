import type { Metadata } from "next";
import Link from "next/link";

import { SelectAuto } from "@/components/SelectAuto";
import { EntetePage, IconeModifier, IconeRecherche, th, td } from "@/components/ui";
import { regions } from "@/data/referentiel";
import { listerTribunaux, slugTribunal } from "@/lib/tribunaux";

export const metadata: Metadata = { title: "Tribunaux" };

export default async function ListeTribunaux({ searchParams }: PageProps<"/tribunaux">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const region = typeof sp.region === "string" ? sp.region : "";
  const tribunaux = await listerTribunaux({ q, region });

  return (
    <>
      <EntetePage titre={`${tribunaux.length} tribunau${tribunaux.length > 1 ? "x" : "l"}`} />

      <form className="mb-6 flex flex-wrap items-center gap-4" role="search">
        <div className="relative w-full max-w-sm">
          <input name="q" defaultValue={q} placeholder="Rechercher (nom, CP, département)…" aria-label="Rechercher" className="field pr-10" />
          <button type="submit" aria-label="Rechercher" className="absolute inset-y-0 right-0 grid w-10 place-items-center text-ink/50 hover:text-brand">
            <IconeRecherche />
          </button>
        </div>
        <SelectAuto name="region" defaultValue={region} aria-label="Région" className="field w-auto">
          <option value="">Toutes les régions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </SelectAuto>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface">
            <tr>
              <th className={th}>Tribunal</th>
              <th className={th}>Adresse</th>
              <th className={th}>CP</th>
              <th className={th}>Département</th>
              <th className={th}>Téléphone</th>
              <th className="w-12" />
            </tr>
          </thead>
          <tbody>
            {tribunaux.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  Aucun tribunal ne correspond à cette recherche.
                </td>
              </tr>
            )}
            {tribunaux.map((t) => (
              <tr key={t.code} className="border-t border-line hover:bg-surface">
                <td className={td}>
                  <span className="font-medium">{t.nom}</span>
                  {t.juridiction && <span className="block text-xs text-muted">{t.juridiction}</span>}
                </td>
                <td className={`${td} text-ink/80`}>{t.adresse || <span className="text-muted">—</span>}</td>
                <td className={td}>{t.codePostal}</td>
                <td className={`${td} whitespace-nowrap`}>{t.departement && `${t.nomDepartement} (${t.departement})`}</td>
                <td className={`${td} whitespace-nowrap`}>{t.telephone}</td>
                <td className="pr-4 text-right">
                  <Link
                    href={`/tribunaux/${slugTribunal(t)}`}
                    aria-label={`Modifier ${t.nom}`}
                    className="inline-grid size-8 place-items-center rounded-md text-ink/50 hover:bg-brand-soft hover:text-brand"
                  >
                    <IconeModifier />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
