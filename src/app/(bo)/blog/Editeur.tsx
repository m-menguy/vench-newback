"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { BadgeEtat } from "@/components/blog/BadgeEtat";
import { EditeurTexte } from "@/components/blog/EditeurTexte";
import { IconeCorbeille, IconeDupliquer, IconeOeil, svg } from "@/components/blog/icones";
import { ModaleMediatheque } from "@/components/blog/Mediatheque";
import { Vignette } from "@/components/blog/Vignette";
import {
  etatArticle,
  extraitAuto,
  formatDateHeure,
  LIMITES_SEO,
  maintenantParis,
  slugifier,
  tempsLecture,
  texteBrut,
  type Article,
  type Categorie,
  type Media,
} from "@/lib/blog/types";

import { dupliquerArticle, enregistrerArticle, supprimerArticleAction } from "./actions";

type Props = {
  article: Article | null;
  categories: Categorie[];
  medias: Media[];
  urlSite: string;
  lienApercu?: string;
  lienPublic?: string;
  nbRevisions: number;
};

export function Editeur({ article, categories, medias, urlSite, lienApercu, lienPublic, nbRevisions }: Props) {
  const [etat, action] = useActionState(enregistrerArticle, null);
  const form = useRef<HTMLFormElement>(null);
  const editeurPret = useRef(false);

  const [titre, setTitre] = useState(article?.titre ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  // L'adresse suit le titre tant qu'elle n'a pas été modifiée à la main et que l'article n'a jamais été publié
  const [slugAuto, setSlugAuto] = useState(!article || (article.statut === "brouillon" && article.slug === slugifier(article.titre)));
  const [editionSlug, setEditionSlug] = useState(false);
  const [categorie, setCategorie] = useState(article?.categorie ?? categories[0]?.slug ?? "");
  const [date, setDate] = useState(article?.datePublication ?? "");
  const [image, setImage] = useState(article?.image ?? "");
  const [imageAlt, setImageAlt] = useState(article?.imageAlt ?? "");
  const [extrait, setExtrait] = useState(article?.extrait ?? "");
  const [description, setDescription] = useState(article?.description ?? "");
  const [titreSeo, setTitreSeo] = useState(article?.titreSeo ?? "");
  const [contenu, setContenu] = useState(article?.contenuHtml ?? "");
  const [mots, setMots] = useState(0);
  const [mediatheque, setMediatheque] = useState(false);
  const [modifie, setModifie] = useState(false);

  const etatActuel = article ? etatArticle(article) : "brouillon";
  const enLigne = article?.statut === "publie";
  const futur = !!date && date > maintenantParis();

  // Alerte avant de quitter la page avec des modifications non enregistrées
  useEffect(() => {
    if (!modifie) return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [modifie]);

  // Ctrl+S / Cmd+S : enregistrer sans changer l'état de publication
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        form.current?.requestSubmit(form.current.querySelector<HTMLButtonElement>("button[data-raccourci]") ?? undefined);
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  // Erreur renvoyée par le serveur : on place le curseur sur le champ concerné
  useEffect(() => {
    if (!etat?.champ) return;
    const el = form.current?.querySelector<HTMLElement>(`[data-champ="${etat.champ}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus?.();
  }, [etat]);

  const cat = categories.find((c) => c.slug === categorie);

  return (
    <>
      <form
        ref={form}
        action={action}
        onInput={() => setModifie(true)}
        onSubmit={() => setModifie(false)}
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-8"
      >
        {article && <input type="hidden" name="id" value={article.id} />}
        <input type="hidden" name="contenuHtml" value={contenu} />
        <input type="hidden" name="image" value={image} />
        <input type="hidden" name="imageAlt" value={imageAlt} />

        {/* ---------------------------------------------------------- Colonne principale */}
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
            <Link href="/blog" className="btn-ghost -ml-3 px-2">
              <svg {...svg} width={16} height={16}>
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Articles
            </Link>
            <BadgeEtat etat={etatActuel} />
            {article && <span className="text-muted">Modifié le {new Date(article.modifieLe).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" })}</span>}
            {modifie && <span className="font-medium text-amber-700">· Modifications non enregistrées</span>}
          </div>

          {etat?.erreur && (
            <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {etat.erreur}
            </p>
          )}

          <label htmlFor="titre" className="sr-only">
            Titre
          </label>
          <textarea
            id="titre"
            name="titre"
            data-champ="titre"
            rows={1}
            value={titre}
            onChange={(e) => {
              setTitre(e.target.value);
              if (slugAuto) setSlug(slugifier(e.target.value));
            }}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            placeholder="Titre de l'article"
            className="field-sizing-content w-full resize-none bg-transparent font-serif text-3xl leading-tight font-semibold text-ink outline-none placeholder:text-ink/25 sm:text-4xl"
          />

          <div className="mt-2 mb-6 flex min-h-8 flex-wrap items-center gap-1 text-sm text-muted">
            <span>{urlSite.replace(/^https?:\/\//, "")}/blog/</span>
            {editionSlug ? (
              <input
                name="slug"
                data-champ="slug"
                value={slug}
                autoFocus
                onChange={(e) => {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  setSlugAuto(false);
                }}
                onBlur={() => {
                  setSlug((s) => slugifier(s) || slugifier(titre));
                  setEditionSlug(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.currentTarget.blur();
                  }
                }}
                className="min-w-64 flex-1 rounded border border-brand bg-white px-1.5 py-0.5 text-ink outline-none"
              />
            ) : (
              <>
                <input type="hidden" name="slug" value={slug} />
                <span className="font-medium text-ink">{slug || "…"}</span>
                <button type="button" data-champ="slug" onClick={() => setEditionSlug(true)} className="ml-1 rounded px-1.5 py-0.5 text-xs font-medium text-brand hover:bg-brand-soft">
                  Modifier
                </button>
              </>
            )}
            {enLigne && article && slug !== article.slug && (
              <span className="basis-full text-xs text-amber-700">
                Attention : l&apos;ancienne adresse /blog/{article.slug} ne fonctionnera plus. Pensez à mettre à jour les liens qui y mènent.
              </span>
            )}
          </div>

          <div data-champ="contenu" tabIndex={-1} className="outline-none">
            <EditeurTexte
              valeurInitiale={article?.contenuHtml ?? ""}
              medias={medias}
              urlSite={urlSite}
              onChange={(html, n) => {
                // Le premier appel (création de l'éditeur) normalise le HTML : ce n'est pas une modification
                if (editeurPret.current) setModifie(true);
                editeurPret.current = true;
                setContenu(html);
                setMots(n || texteBrut(html).split(" ").filter(Boolean).length);
              }}
            />
          </div>
          <p className="mt-2 text-right text-xs text-muted tabular-nums">
            {mots.toLocaleString("fr-FR")} mot{mots > 1 ? "s" : ""} · lecture {tempsLecture(mots)} min · <kbd className="rounded border border-line bg-white px-1">Ctrl</kbd>+<kbd className="rounded border border-line bg-white px-1">S</kbd> pour enregistrer
          </p>
        </div>

        {/* ---------------------------------------------------------- Colonne latérale */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pb-4 lg:[scrollbar-width:thin]">
          <Panneau titre="Publication">
            <div className="space-y-4">
              <div>
                <label htmlFor="datePublication" className="label">
                  Date de publication
                </label>
                <input
                  id="datePublication"
                  name="datePublication"
                  data-champ="datePublication"
                  type="datetime-local"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="field tabular-nums"
                />
                <p className="mt-1.5 text-xs text-muted">
                  {!date
                    ? "Vide : l'article paraîtra dès sa publication, à la date du jour."
                    : futur
                      ? `${enLigne ? "Programmé" : "À la publication, sera programmé"} : paraîtra automatiquement le ${formatDateHeure(date)}.`
                      : enLigne
                        ? `En ligne, daté du ${formatDateHeure(date)}.`
                        : "Date passée : l'article paraîtra dès sa publication, antidaté à cette date."}
                </p>
              </div>
              <div>
                <label htmlFor="auteur" className="label">
                  Auteur
                </label>
                <input id="auteur" name="auteur" defaultValue={article?.auteur ?? "Rédaction Vench"} className="field" />
              </div>
              <label className="flex items-start gap-2.5 text-sm">
                <input type="checkbox" name="misEnAvant" defaultChecked={article?.misEnAvant} className="mt-0.5 size-4" />
                <span>
                  Mettre à la une
                  <span className="block text-xs text-muted">Affiché en tête de la page Blog du site.</span>
                </span>
              </label>
            </div>

            <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5">
              {enLigne ? (
                <>
                  <BoutonEnvoi intention="enregistrer" raccourci className="btn-primary w-full">
                    {futur ? "Mettre à jour la programmation" : "Mettre à jour"}
                  </BoutonEnvoi>
                  <BoutonEnvoi intention="depublier" className="btn-ghost w-full text-ink/70" confirmation="Retirer cet article du site ? Il repassera en brouillon.">
                    Dépublier (repasser en brouillon)
                  </BoutonEnvoi>
                </>
              ) : (
                <>
                  <BoutonEnvoi intention="publier" className="btn-primary w-full">
                    {futur ? "Programmer la publication" : "Publier"}
                  </BoutonEnvoi>
                  <BoutonEnvoi intention="brouillon" raccourci className="btn-outline w-full">
                    Enregistrer le brouillon
                  </BoutonEnvoi>
                </>
              )}
              {lienApercu && (
                <a
                  href={lienApercu}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost w-full"
                  onClick={(e) => {
                    if (modifie && !window.confirm("L'aperçu montre la dernière version enregistrée. L'ouvrir quand même ?")) e.preventDefault();
                  }}
                >
                  <IconeOeil />
                  Aperçu sur le site
                </a>
              )}
              {lienPublic && etatActuel === "publie" && (
                <a href={lienPublic} target="_blank" rel="noreferrer" className="text-center text-xs text-muted underline underline-offset-2 hover:text-ink">
                  Voir l&apos;article en ligne
                </a>
              )}
            </div>
          </Panneau>

          <Panneau titre="Catégorie">
            <fieldset className="space-y-1" data-champ="categorie">
              <legend className="sr-only">Catégorie</legend>
              {categories.map((c) => (
                <label key={c.slug} className={`flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors ${categorie === c.slug ? "bg-brand-soft font-medium" : "hover:bg-surface"}`}>
                  <input type="radio" name="categorie" value={c.slug} checked={categorie === c.slug} onChange={() => setCategorie(c.slug)} className="size-4" />
                  {c.libelle}
                </label>
              ))}
            </fieldset>
            <Link href="/blog/categories" className="mt-2 inline-block text-xs text-muted underline underline-offset-2 hover:text-ink">
              Gérer les catégories
            </Link>
          </Panneau>

          <Panneau titre="Image de couverture">
            {image ? (
              <div className="group relative">
                <Vignette src={image} alt={imageAlt} className="aspect-[16/9] w-full rounded-lg" />
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  <button type="button" onClick={() => setMediatheque(true)} className="rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium shadow-sm hover:text-brand">
                    Changer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImage("");
                      setImageAlt("");
                      setModifie(true);
                    }}
                    className="rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-red-600 shadow-sm"
                  >
                    Retirer
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setMediatheque(true)}
                className="grid aspect-[16/9] w-full place-items-center rounded-lg border-2 border-dashed border-line text-sm text-muted transition-colors hover:border-brand hover:bg-brand-soft/40 hover:text-brand"
              >
                <span className="flex flex-col items-center gap-1.5">
                  <svg {...svg} width={24} height={24} strokeWidth={1.5}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
                  </svg>
                  Choisir une image
                </span>
              </button>
            )}
            {image && (
              <div className="mt-3">
                <label htmlFor="imageAltVisible" className="label">
                  Texte alternatif
                </label>
                <input id="imageAltVisible" value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} placeholder={titre || "Description de l'image"} className="field" />
              </div>
            )}
            <p className="mt-2 text-xs text-muted">Format 16:9 conseillé (1600 × 900 px). Sert aussi d&apos;image de partage sur les réseaux sociaux.</p>
          </Panneau>

          <Panneau titre="Extrait">
            <textarea
              id="extrait"
              name="extrait"
              data-champ="extrait"
              rows={4}
              value={extrait}
              onChange={(e) => setExtrait(e.target.value)}
              placeholder="Chapô affiché sur les cartes du blog. Laissé vide, il est tiré du début de l'article."
              className="field resize-y"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
              <button
                type="button"
                className="underline underline-offset-2 hover:text-ink"
                onClick={() => {
                  setExtrait(extraitAuto(contenu));
                  setModifie(true);
                }}
              >
                Reprendre le début de l&apos;article
              </button>
              <span className="tabular-nums">{extrait.length} car.</span>
            </div>
          </Panneau>

          <Panneau titre="Référencement" ouvert={false}>
            <div className="space-y-4">
              <Compteur id="titreSeo" label="Titre pour Google" valeur={titreSeo} max={LIMITES_SEO.titre}>
                <input id="titreSeo" name="titreSeo" value={titreSeo} onChange={(e) => setTitreSeo(e.target.value)} placeholder={titre || "Titre de l'article"} className="field" />
              </Compteur>
              <Compteur id="description" label="Meta description" valeur={description} max={LIMITES_SEO.description}>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={extrait || "Résumé affiché dans les résultats de recherche"}
                  className="field resize-y"
                />
              </Compteur>

              <div className="rounded-lg border border-line bg-white p-3.5 font-[Arial,sans-serif]">
                <p className="mb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Aperçu Google</p>
                <p className="truncate text-xs text-[#4d5156]">
                  {urlSite.replace(/^https?:\/\//, "")} › blog › {slug || "…"}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[17px] leading-snug text-[#1a0dab]">{(titreSeo || titre || "Titre de l'article") + " | Vench"}</p>
                <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#4d5156]">
                  {article?.datePublication && <span className="text-[#70757a]">{formatDateHeure(article.datePublication).split(" à")[0]} — </span>}
                  {description || extrait || "La meta description apparaîtra ici."}
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-sm">
                <input type="checkbox" name="noindex" defaultChecked={article?.noindex} className="mt-0.5 size-4" />
                <span>
                  Ne pas indexer
                  <span className="block text-xs text-muted">L&apos;article reste accessible mais n&apos;apparaît pas dans Google.</span>
                </span>
              </label>
              <div>
                <label htmlFor="ancienneUrl" className="label">
                  Ancienne adresse (redirection 301)
                </label>
                <input id="ancienneUrl" name="ancienneUrl" defaultValue={article?.ancienneUrl} placeholder="/mon-ancien-article.html" className="field" />
              </div>
            </div>
          </Panneau>

          {article && (
            <Panneau titre="Autres actions" ouvert={false}>
              <div className="flex flex-col gap-1">
                <Link href={`/blog/${article.id}/historique`} className="btn-ghost justify-start px-2.5">
                  <svg {...svg}>
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5M12 7v5l3 2" />
                  </svg>
                  Historique des versions
                  <span className="ml-auto rounded-full bg-ink/5 px-2 text-xs">{nbRevisions}</span>
                </Link>
                <button type="submit" form="form-dupliquer" className="btn-ghost justify-start px-2.5">
                  <IconeDupliquer />
                  Dupliquer
                </button>
                <button
                  type="submit"
                  form="form-supprimer"
                  className="btn-ghost justify-start px-2.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={(e) => {
                    if (!window.confirm(`Supprimer définitivement « ${article.titre} » ?${etatActuel === "publie" ? " Il disparaîtra du site." : ""}`)) e.preventDefault();
                    else setModifie(false);
                  }}
                >
                  <IconeCorbeille />
                  Supprimer l&apos;article
                </button>
              </div>
            </Panneau>
          )}

          {cat && <p className="px-1 text-xs text-muted">Catégorie « {cat.libelleCourt} » sur les cartes du blog.</p>}
        </aside>
      </form>

      {article && (
        <>
          <form id="form-dupliquer" action={dupliquerArticle} hidden>
            <input type="hidden" name="id" value={article.id} />
          </form>
          <form id="form-supprimer" action={supprimerArticleAction} hidden>
            <input type="hidden" name="id" value={article.id} />
          </form>
        </>
      )}

      <ModaleMediatheque
        ouverte={mediatheque}
        titre="Image de couverture"
        medias={medias}
        onFermer={() => setMediatheque(false)}
        onChoisir={(m) => {
          setImage(`/medias/${m.fichier}`);
          setImageAlt(m.alt);
          setModifie(true);
          setMediatheque(false);
        }}
      />
    </>
  );
}

function Panneau({ titre, ouvert = true, children }: { titre: string; ouvert?: boolean; children: React.ReactNode }) {
  return (
    <details open={ouvert} className="card group">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 [&::-webkit-details-marker]:hidden">
        <h2 className="section-title text-base">{titre}</h2>
        <svg {...svg} width={16} height={16} className="text-ink/40 transition-transform group-open:rotate-180">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

function Compteur({ id, label, valeur, max, children }: { id: string; label: string; valeur: string; max: number; children: React.ReactNode }) {
  const n = valeur.length;
  const couleur = n === 0 ? "text-muted" : n > max ? "text-red-600" : n > max * 0.6 ? "text-emerald-600" : "text-amber-600";
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={id} className="label mb-0">
          {label}
        </label>
        <span className={`text-xs tabular-nums ${couleur}`}>
          {n} / {max}
        </span>
      </div>
      {children}
    </div>
  );
}

function BoutonEnvoi({
  intention,
  raccourci,
  confirmation,
  className,
  children,
}: {
  intention: string;
  raccourci?: boolean;
  confirmation?: string;
  className: string;
  children: React.ReactNode;
}) {
  const { pending, data } = useFormStatus();
  const moi = pending && data?.get("intention") === intention;
  return (
    <button
      type="submit"
      name="intention"
      value={intention}
      data-raccourci={raccourci ? "" : undefined}
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (confirmation && !window.confirm(confirmation)) e.preventDefault();
      }}
    >
      {moi && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}
