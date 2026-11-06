"use client";

import { useState } from "react";

import { Champ } from "@/components/ui";

function Periode({ prefixe, du, au, setDu, setAu }: { prefixe: string; du: string; au: string; setDu: (s: string) => void; setAu: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-4">
      <Champ label="Du" htmlFor={`${prefixe}-du`}>
        <input id={`${prefixe}-du`} type="date" value={du} max={au || undefined} onChange={(e) => setDu(e.target.value)} className="field" />
      </Champ>
      <Champ label="Au" htmlFor={`${prefixe}-au`}>
        <input id={`${prefixe}-au`} type="date" value={au} min={du || undefined} onChange={(e) => setAu(e.target.value)} className="field" />
      </Champ>
    </div>
  );
}

const lienCsv = (chemin: string, params: [string, string][]) =>
  `${chemin}?${new URLSearchParams(params.filter(([, v]) => v)).toString()}`;

export function Extraction({ colonnes }: { colonnes: { cle: string; libelle: string }[] }) {
  const [vDu, setVDu] = useState("");
  const [vAu, setVAu] = useState("");
  const [aDu, setADu] = useState("");
  const [aAu, setAAu] = useState("");
  const [champs, setChamps] = useState<string[]>([]);
  const tous = champs.length === colonnes.length;

  return (
    <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
      <section className="card p-6">
        <h2 className="section-title mb-5">Liste des ventes</h2>
        <Periode prefixe="ventes" du={vDu} au={vAu} setDu={setVDu} setAu={setVAu} />

        <fieldset className="mt-6 rounded-xl border border-line p-5">
          <legend className="px-2 text-sm font-semibold text-brand">Colonnes à exporter</legend>
          <label className="mb-4 flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-4" checked={tous} onChange={() => setChamps(tous ? [] : colonnes.map((c) => c.cle))} />
            Tous / aucun
          </label>
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {colonnes.map((c) => (
              <label key={c.cle} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={champs.includes(c.cle)}
                  onChange={() => setChamps((l) => (l.includes(c.cle) ? l.filter((x) => x !== c.cle) : [...l, c.cle]))}
                />
                {c.libelle}
              </label>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">Sans sélection, toutes les colonnes sont exportées.</p>
        </fieldset>

        <div className="mt-6 flex justify-end">
          <a
            href={lienCsv("/extraction/ventes.csv", [["du", vDu], ["au", vAu], ...champs.map((c): [string, string] => ["champ", c])])}
            className="btn-primary"
            download
          >
            Télécharger (CSV)
          </a>
        </div>
      </section>

      <section className="card self-start p-6">
        <h2 className="section-title mb-5">Liste des inscriptions / abonnés</h2>
        <Periode prefixe="abonnes" du={aDu} au={aAu} setDu={setADu} setAu={setAAu} />
        <div className="mt-6 flex justify-end">
          <a href={lienCsv("/extraction/abonnes.csv", [["du", aDu], ["au", aAu]])} className="btn-primary" download>
            Télécharger (CSV)
          </a>
        </div>
      </section>
    </div>
  );
}
