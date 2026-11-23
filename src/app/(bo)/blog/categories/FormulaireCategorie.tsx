"use client";

import { useActionState, useState } from "react";

import { Champ } from "@/components/ui";
import { slugifier, type Categorie } from "@/lib/blog/types";

import { enregistrerCategorie, supprimerCategorieAction } from "../actions";

export function FormulaireCategorie({ categorie }: { categorie?: Categorie }) {
  const [etat, action, enCours] = useActionState(enregistrerCategorie, null);
  const [libelle, setLibelle] = useState(categorie?.libelle ?? "");
  const [slug, setSlug] = useState(categorie?.slug ?? "");
  const [slugManuel, setSlugManuel] = useState(!!categorie);
  const id = categorie?.slug ?? "nouvelle";

  return (
    <form
      action={action}
      className="space-y-4"
      onSubmit={() => {
        if (!categorie) setTimeout(() => (setLibelle(""), setSlug(""), setSlugManuel(false)), 0);
      }}
    >
      {categorie && <input type="hidden" name="ancienSlug" value={categorie.slug} />}
      {etat?.erreur && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{etat.erreur}</p>}
      {etat?.succes && <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{etat.succes}</p>}
      <Champ label="Libellé" htmlFor={`libelle-${id}`}>
        <input
          id={`libelle-${id}`}
          name="libelle"
          required
          value={libelle}
          onChange={(e) => {
            setLibelle(e.target.value);
            if (!slugManuel) setSlug(slugifier(e.target.value));
          }}
          className="field"
        />
      </Champ>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Libellé court" htmlFor={`court-${id}`}>
          <input id={`court-${id}`} name="libelleCourt" defaultValue={categorie?.libelleCourt} placeholder={libelle} className="field" />
        </Champ>
        <Champ label="Identifiant (URL)" htmlFor={`slug-${id}`}>
          <input
            id={`slug-${id}`}
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugManuel(true);
            }}
            className="field font-mono text-xs"
          />
        </Champ>
      </div>
      <Champ label="Description" htmlFor={`desc-${id}`}>
        <textarea id={`desc-${id}`} name="description" rows={2} defaultValue={categorie?.description} className="field resize-y" />
      </Champ>
      {categorie && slug !== categorie.slug && (
        <p className="text-xs text-amber-700">Changer l&apos;identifiant modifie l&apos;adresse du filtre sur le site ; les articles suivent automatiquement.</p>
      )}
      <button type="submit" disabled={enCours} className="btn-primary">
        {enCours ? "Enregistrement…" : categorie ? "Enregistrer" : "Créer la catégorie"}
      </button>
    </form>
  );
}

export function SuppressionCategorie({ slug, articles }: { slug: string; articles: number }) {
  const [etat, action, enCours] = useActionState(supprimerCategorieAction, null);
  return (
    <form action={action} className="mt-5 border-t border-line pt-4">
      <input type="hidden" name="slug" value={slug} />
      {etat?.erreur && <p role="alert" className="mb-2 text-sm text-red-700">{etat.erreur}</p>}
      <button
        type="submit"
        disabled={enCours || articles > 0}
        title={articles > 0 ? "Déplacez d'abord les articles de cette catégorie" : undefined}
        onClick={(e) => !window.confirm("Supprimer cette catégorie ?") && e.preventDefault()}
        className="text-sm font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
      >
        Supprimer la catégorie{articles > 0 && ` (contient ${articles} article${articles > 1 ? "s" : ""})`}
      </button>
    </form>
  );
}
