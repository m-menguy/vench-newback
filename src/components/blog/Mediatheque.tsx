"use client";

/* eslint-disable @next/next/no-img-element -- images de la médiathèque servies par /medias (réécriture) */

import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import { enregistrerAltMedia, supprimerMediaAction, televerserMedia } from "@/app/(bo)/blog/actions";
import { contient } from "@/lib/format";
import type { Media } from "@/lib/blog/types";

import { IconeCorbeille, svg } from "./icones";

const chemin = (m: Media) => `/medias/${m.fichier}`;
const ACCEPTES = "image/jpeg,image/png,image/webp,image/gif,image/avif";

type Envoi = { id: string; nom: string; erreur?: string; fini?: boolean };

/**
 * Médiathèque du blog.
 * - mode « gestion » (page Médiathèque) : téléverser, renseigner le texte alternatif, supprimer ;
 * - mode « choix » (éditeur) : idem, plus « Utiliser cette image » qui renvoie le média choisi.
 */
export function Mediatheque({
  medias: initiaux,
  mode = "gestion",
  onChoisir,
}: {
  medias: Media[];
  mode?: "gestion" | "choix";
  onChoisir?: (m: Media) => void;
}) {
  const [medias, setMedias] = useState(initiaux);
  const [q, setQ] = useState("");
  const [selection, setSelection] = useState<string | null>(null);
  const [envois, setEnvois] = useState<Envoi[]>([]);
  const [survol, setSurvol] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Liste rafraîchie par le serveur (après un téléversement) : on repart de la nouvelle liste
  const [source, setSource] = useState(initiaux);
  if (source !== initiaux) {
    setSource(initiaux);
    setMedias(initiaux);
  }

  const visibles = useMemo(() => medias.filter((m) => contient(m.nomOriginal, q) || contient(m.alt, q)), [medias, q]);
  const choisi = medias.find((m) => m.fichier === selection) ?? null;

  async function envoyer(fichiers: FileList | File[]) {
    const liste = Array.from(fichiers);
    const lots = liste.map((f, i) => ({ id: `${Date.now()}-${i}`, nom: f.name }));
    setEnvois((e) => [...lots, ...e]);
    // Un fichier après l'autre : progression lisible et charge serveur limitée
    for (const [i, f] of liste.entries()) {
      const fd = new FormData();
      fd.set("fichier", f);
      const r = await televerserMedia(fd);
      setEnvois((e) => e.map((x) => (x.id === lots[i].id ? { ...x, fini: true, erreur: r.erreur } : x)));
      if (r.media) {
        const media = r.media;
        setMedias((m) => [media, ...m]);
        setSelection(media.fichier);
      }
    }
    // Les envois réussis disparaissent après quelques secondes
    setTimeout(() => setEnvois((e) => e.filter((x) => !x.fini || x.erreur)), 4000);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
        <div
          role="button"
          tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setSurvol(true);
          }}
          onDragLeave={() => setSurvol(false)}
          onDrop={(e) => {
            e.preventDefault();
            setSurvol(false);
            if (e.dataTransfer.files.length) envoyer(e.dataTransfer.files);
          }}
          className={`mb-5 flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-6 text-center text-sm transition-colors ${
            survol ? "border-brand bg-brand-soft" : "border-brand/35 bg-white hover:border-brand hover:bg-brand-soft/40"
          }`}
        >
          <svg {...svg} width={28} height={28} strokeWidth={1.4} className="shrink-0 text-brand">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
          </svg>
          <span className="text-ink/70">
            Glissez-déposez vos images ou <span className="font-medium text-brand underline underline-offset-2">parcourez</span>
            <span className="block text-xs text-muted">jpg, png, webp, gif, avif · 10 Mo max · converties en WebP, 2000 px de large au plus</span>
          </span>
          <input
            ref={input}
            type="file"
            accept={ACCEPTES}
            multiple
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              if (e.target.files?.length) envoyer(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {envois.length > 0 && (
          <ul className="mb-5 space-y-1.5 text-sm" aria-live="polite">
            {envois.map((e) => (
              <li key={e.id} className="flex items-center gap-2">
                {!e.fini ? (
                  <span className="size-3.5 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-hidden />
                ) : e.erreur ? (
                  <span className="text-red-600" aria-hidden>✕</span>
                ) : (
                  <span className="text-emerald-600" aria-hidden>✓</span>
                )}
                <span className={e.erreur ? "text-red-700" : "text-ink/80"}>{e.erreur ?? e.nom}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mb-4 flex items-center gap-3">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer par nom ou texte alternatif" aria-label="Filtrer les images" className="field max-w-xs" />
          <span className="text-sm text-muted">
            {visibles.length} image{visibles.length > 1 ? "s" : ""}
          </span>
        </div>

        {visibles.length === 0 ? (
          <p className="rounded-xl border border-line bg-white px-6 py-12 text-center text-sm text-muted">
            {medias.length ? "Aucune image ne correspond." : "La médiathèque est vide : téléversez une première image."}
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {visibles.map((m) => {
              const actif = m.fichier === selection;
              return (
                <li key={m.fichier}>
                  <button
                    type="button"
                    onClick={() => setSelection(m.fichier)}
                    onDoubleClick={() => mode === "choix" && onChoisir?.(m)}
                    aria-pressed={actif}
                    className={`group relative block aspect-square w-full overflow-hidden rounded-lg bg-surface ring-2 transition ${
                      actif ? "ring-brand ring-offset-2" : "ring-transparent hover:ring-line"
                    }`}
                  >
                    <img src={chemin(m)} alt={m.alt} loading="lazy" className="size-full object-cover" />
                    {!m.alt && (
                      <span className="absolute top-1.5 left-1.5 rounded bg-white/90 px-1.5 py-px text-[10px] font-semibold text-amber-700" title="Texte alternatif manquant">
                        ALT
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        {choisi ? (
          <DetailMedia
            key={choisi.fichier}
            media={choisi}
            mode={mode}
            onChoisir={onChoisir}
            onAlt={(alt) => setMedias((l) => l.map((x) => (x.fichier === choisi.fichier ? { ...x, alt } : x)))}
            onSupprime={() => {
              setMedias((l) => l.filter((x) => x.fichier !== choisi.fichier));
              setSelection(null);
            }}
          />
        ) : (
          <p className="rounded-xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">Sélectionnez une image pour voir ses détails.</p>
        )}
      </aside>
    </div>
  );
}

function DetailMedia({
  media,
  mode,
  onChoisir,
  onAlt,
  onSupprime,
}: {
  media: Media;
  mode: "gestion" | "choix";
  onChoisir?: (m: Media) => void;
  onAlt: (alt: string) => void;
  onSupprime: () => void;
}) {
  const [alt, setAlt] = useState(media.alt);
  const [erreur, setErreur] = useState<string>();
  const [copie, setCopie] = useState(false);
  const [enCours, demarrer] = useTransition();
  const modifie = alt.trim() !== media.alt;

  const sauverAlt = () =>
    modifie &&
    demarrer(async () => {
      await enregistrerAltMedia(media.fichier, alt);
      onAlt(alt.trim());
    });

  return (
    <div className="card overflow-hidden">
      <div className="grid aspect-[4/3] place-items-center bg-[repeating-conic-gradient(#f3f3f3_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
        <img src={chemin(media)} alt={media.alt} className="max-h-full max-w-full object-contain" />
      </div>
      <div className="space-y-4 p-5 text-sm">
        <div>
          <p className="truncate font-medium" title={media.nomOriginal}>
            {media.nomOriginal}
          </p>
          <p className="mt-0.5 text-xs text-muted tabular-nums">
            {media.largeur} × {media.hauteur} px · {(media.taille / 1024).toFixed(0)} Ko · {new Date(media.ajouteLe).toLocaleDateString("fr-FR")}
          </p>
        </div>

        <div>
          <label htmlFor="alt-media" className="label">
            Texte alternatif
          </label>
          <textarea
            id="alt-media"
            rows={2}
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={sauverAlt}
            placeholder="Décrivez l'image (accessibilité et référencement)"
            className="field resize-none"
          />
          <p className="mt-1 h-4 text-xs text-muted" aria-live="polite">
            {enCours ? "Enregistrement…" : modifie ? "Modifié : quittez le champ pour enregistrer" : ""}
          </p>
        </div>

        <div>
          <span className="label">Adresse</span>
          <div className="flex gap-2">
            <code className="min-w-0 flex-1 truncate rounded-md bg-surface px-2.5 py-2 text-xs">{chemin(media)}</code>
            <button
              type="button"
              className="btn-ghost px-2.5 text-xs"
              onClick={async () => {
                await navigator.clipboard.writeText(chemin(media));
                setCopie(true);
                setTimeout(() => setCopie(false), 1500);
              }}
            >
              {copie ? "Copié" : "Copier"}
            </button>
          </div>
        </div>

        {erreur && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{erreur}</p>}

        <div className="flex items-center gap-2 pt-1">
          {mode === "choix" && (
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={() => onChoisir?.({ ...media, alt: alt.trim() })}
            >
              Utiliser cette image
            </button>
          )}
          <button
            type="button"
            title="Supprimer l'image"
            className={`btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700 ${mode === "choix" ? "px-2.5" : ""}`}
            disabled={enCours}
            onClick={() => {
              if (!window.confirm("Supprimer définitivement cette image ?")) return;
              demarrer(async () => {
                const r = await supprimerMediaAction(media.fichier);
                if (r.erreur) setErreur(r.erreur);
                else onSupprime();
              });
            }}
          >
            <IconeCorbeille />
            {mode === "gestion" && "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Médiathèque en fenêtre modale (éditeur : image de couverture, image dans le texte) */
export function ModaleMediatheque({
  ouverte,
  titre = "Choisir une image",
  medias,
  onFermer,
  onChoisir,
}: {
  ouverte: boolean;
  titre?: string;
  medias: Media[];
  onFermer: () => void;
  onChoisir: (m: Media) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouverte && !d.open) d.showModal();
    if (!ouverte && d.open) d.close();
  }, [ouverte]);

  return (
    <dialog
      ref={ref}
      onClose={onFermer}
      onClick={(e) => e.target === ref.current && onFermer()}
      className="m-auto w-[min(72rem,calc(100vw-2rem))] max-w-none rounded-2xl bg-[#faf8f6] p-0 shadow-2xl backdrop:bg-ink/50 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center justify-between border-b border-line bg-white px-6 py-4">
        <h2 className="section-title">{titre}</h2>
        <button type="button" onClick={onFermer} aria-label="Fermer" className="rounded-md p-1.5 text-ink/60 hover:bg-ink/5 hover:text-ink">
          <svg {...svg} width={20} height={20}>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div className="max-h-[calc(100vh-10rem)] overflow-y-auto p-6">{ouverte && <Mediatheque medias={medias} mode="choix" onChoisir={onChoisir} />}</div>
    </dialog>
  );
}
