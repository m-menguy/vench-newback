"use client";

import Link from "next/link";
import { useState } from "react";

import { th, td } from "@/components/ui";
import { formatDate, formatPrix } from "@/lib/format";

type Ligne = {
  id: number;
  titre: string;
  dateVente: string;
  tribunal: string;
  ville: string;
  miseAPrix: number;
  avocat: string;
  documents: string[];
  justificatif?: string;
};

type Tri = "id" | "dateVente" | "miseAPrix" | "ville";

export function TableauVentes({ ventes }: { ventes: Ligne[] }) {
  const [choix, setChoix] = useState<number | null>(ventes.length === 1 ? ventes[0].id : null);
  const [panneau, setPanneau] = useState<"documents" | "justificatif" | null>(null);
  const [tri, setTri] = useState<{ cle: Tri; sens: 1 | -1 }>({ cle: "dateVente", sens: -1 });
  const vente = ventes.find((v) => v.id === choix);

  const triees = [...ventes].sort((a, b) => {
    const x = a[tri.cle];
    const y = b[tri.cle];
    return tri.sens * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "fr"));
  });

  const entete = (cle: Tri, libelle: string, droite = false) => (
    <th className={`${th} ${droite ? "text-right" : ""}`} aria-sort={tri.cle === cle ? (tri.sens === 1 ? "ascending" : "descending") : undefined}>
      <button
        type="button"
        onClick={() => setTri((t) => ({ cle, sens: t.cle === cle ? (-t.sens as 1 | -1) : 1 }))}
        className="inline-flex items-center gap-1 uppercase hover:text-ink"
      >
        {libelle}
        <span className={tri.cle === cle ? "text-brand" : "text-ink/30"} aria-hidden>
          {tri.cle === cle && tri.sens === -1 ? "↓" : "↑"}
        </span>
      </button>
    </th>
  );

  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">
          {ventes.length} vente{ventes.length > 1 ? "s" : ""}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={vente ? `/ventes/saisir?id=${vente.id}` : "#"}
            aria-disabled={!vente}
            className={`btn-primary ${vente ? "" : "pointer-events-none opacity-40"}`}
          >
            Modifier
          </Link>
          <button type="button" className="btn-outline" disabled={!vente} onClick={() => setPanneau((p) => (p === "documents" ? null : "documents"))}>
            Documents
          </button>
          <button type="button" className="btn-outline" disabled={!vente} onClick={() => setPanneau((p) => (p === "justificatif" ? null : "justificatif"))}>
            Justificatif
          </button>
        </div>
      </div>

      {vente && panneau && (
        <div className="card mb-4 p-5">
          <h3 className="mb-2 text-sm font-semibold">
            {panneau === "documents" ? "Documents" : "Justificatif de parution"} — vente n° {vente.id}
          </h3>
          {(panneau === "documents" ? vente.documents : vente.justificatif ? [vente.justificatif] : []).length ? (
            <ul className="space-y-1 text-sm">
              {(panneau === "documents" ? vente.documents : [vente.justificatif!]).map((d) => (
                <li key={d} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Aucun fichier.</p>
          )}
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface">
            <tr>
              <th className="w-10" />
              {entete("id", "N°")}
              {entete("dateVente", "Date")}
              <th className={th}>Bien</th>
              {entete("ville", "Ville")}
              <th className={th}>Tribunal</th>
              {entete("miseAPrix", "Mise à prix", true)}
              <th className={th}>Vendeur</th>
            </tr>
          </thead>
          <tbody>
            {triees.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-muted">
                  Aucune vente ne correspond à ces critères.
                </td>
              </tr>
            )}
            {triees.map((v) => (
              <tr
                key={v.id}
                onClick={() => setChoix(v.id)}
                className={`cursor-pointer border-t border-line transition-colors ${choix === v.id ? "bg-brand-soft" : "hover:bg-surface"}`}
              >
                <td className="pl-4">
                  <input
                    type="radio"
                    name="vente"
                    aria-label={`Choisir la vente ${v.id}`}
                    checked={choix === v.id}
                    onChange={() => setChoix(v.id)}
                  />
                </td>
                <td className={`${td} font-medium`}>{v.id}</td>
                <td className={`${td} whitespace-nowrap`}>{formatDate(v.dateVente)}</td>
                <td className={td}>{v.titre}</td>
                <td className={td}>{v.ville}</td>
                <td className={td}>{v.tribunal}</td>
                <td className={`${td} text-right whitespace-nowrap`}>{formatPrix(v.miseAPrix)}</td>
                <td className={`${td} text-ink/70`}>{v.avocat}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
