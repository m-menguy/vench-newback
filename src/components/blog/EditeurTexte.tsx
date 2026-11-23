"use client";

import { Details, DetailsContent, DetailsSummary } from "@tiptap/extension-details";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Media } from "@/lib/blog/types";

import { ModaleMediatheque } from "./Mediatheque";

/**
 * Éditeur de texte riche (Tiptap). Produit du HTML identique à celui des articles importés :
 * titres h2 à h4, listes, citations, liens, images, tableaux, blocs « question / réponse » (details).
 * Le mode « HTML » permet de retoucher le code source.
 */
export function EditeurTexte({
  valeurInitiale,
  onChange,
  medias,
  urlSite,
}: {
  valeurInitiale: string;
  onChange: (html: string, mots: number) => void;
  medias: Media[];
  urlSite: string;
}) {
  const [source, setSource] = useState<string | null>(null);
  const [mediatheque, setMediatheque] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
        code: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { target: null, rel: null },
        },
      }),
      Image.configure({ inline: false }),
      TableKit.configure({ table: { resizable: false } }),
      Details.configure({ persist: true, HTMLAttributes: {} }),
      DetailsSummary,
      DetailsContent,
      Placeholder.configure({
        placeholder: ({ node }) => (node.type.name === "heading" ? "Intertitre" : "Rédigez votre article… (tapez du texte, collez depuis Word ou Google Docs)"),
      }),
      CharacterCount,
    ],
    content: valeurInitiale,
    editorProps: {
      attributes: {
        class: "prose-article min-h-[28rem] px-6 py-6 outline-none sm:px-10 sm:py-8",
        "aria-label": "Contenu de l'article",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML(), editor.storage.characterCount.words()),
    onCreate: ({ editor }) => onChange(editor.getHTML(), editor.storage.characterCount.words()),
  });

  const basculerSource = () => {
    if (!editor) return;
    if (source === null) setSource(formaterHtml(editor.getHTML()));
    else {
      editor.commands.setContent(source, { emitUpdate: true });
      setSource(null);
    }
  };

  return (
    <div className="card overflow-clip">
      <BarreOutils editor={editor} modeSource={source !== null} onSource={basculerSource} onImage={() => setMediatheque(true)} urlSite={urlSite} />
      {source !== null ? (
        <textarea
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            onChange(e.target.value, 0);
          }}
          spellCheck={false}
          aria-label="Code HTML de l'article"
          className="block min-h-[32rem] w-full resize-y bg-[#1e1e1e] px-6 py-5 font-mono text-[13px] leading-relaxed text-[#d4d4d4] outline-none"
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      <ModaleMediatheque
        ouverte={mediatheque}
        titre="Insérer une image"
        medias={medias}
        onFermer={() => setMediatheque(false)}
        onChoisir={(m) => {
          editor?.chain().focus().setImage({ src: `/medias/${m.fichier}`, alt: m.alt }).run();
          setMediatheque(false);
        }}
      />
    </div>
  );
}

/** Indentation légère du HTML pour le mode source */
function formaterHtml(html: string) {
  return html.replace(/<\/(p|h[1-6]|ul|ol|li|blockquote|table|thead|tbody|tr|details|summary|div)>/g, "</$1>\n").replace(/\n{2,}/g, "\n").replace(/(<(ul|ol|table|thead|tbody|tr|details|blockquote)[^>]*>)/g, "$1\n");
}

// ---------------------------------------------------------------- Barre d'outils

function BarreOutils({
  editor,
  modeSource,
  onSource,
  onImage,
  urlSite,
}: {
  editor: Editor | null;
  modeSource: boolean;
  onSource: () => void;
  onImage: () => void;
  urlSite: string;
}) {
  const etat = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bloc: e.isActive("heading", { level: 2 }) ? "h2" : e.isActive("heading", { level: 3 }) ? "h3" : e.isActive("heading", { level: 4 }) ? "h4" : "p",
            gras: e.isActive("bold"),
            italique: e.isActive("italic"),
            souligne: e.isActive("underline"),
            barre: e.isActive("strike"),
            lien: e.isActive("link"),
            puces: e.isActive("bulletList"),
            numeros: e.isActive("orderedList"),
            citation: e.isActive("blockquote"),
            tableau: e.isActive("table"),
            annuler: e.can().undo(),
            retablir: e.can().redo(),
          }
        : null,
  });
  const [lienOuvert, setLienOuvert] = useState(false);

  const off = !editor || modeSource;
  const c = () => editor!.chain().focus();

  return (
    <div className="sticky top-16 z-10 rounded-t-2xl border-b border-line bg-white/95 backdrop-blur">
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5" role="toolbar" aria-label="Mise en forme">
        <Outil titre="Annuler (Ctrl+Z)" desactive={off || !etat?.annuler} onClick={() => c().undo().run()}>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </Outil>
        <Outil titre="Rétablir (Ctrl+Maj+Z)" desactive={off || !etat?.retablir} onClick={() => c().redo().run()}>
          <path d="m15 14 5-5-5-5" />
          <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
        </Outil>
        <Separateur />
        <select
          aria-label="Style du paragraphe"
          disabled={off}
          value={etat?.bloc ?? "p"}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "p") c().setParagraph().run();
            else c().setHeading({ level: Number(v[1]) as 2 | 3 | 4 }).run();
          }}
          className="h-8 rounded-md border-0 bg-transparent px-2 text-sm font-medium text-ink hover:bg-ink/5 focus:ring-2 focus:ring-brand/30 focus:outline-none disabled:opacity-40"
        >
          <option value="p">Paragraphe</option>
          <option value="h2">Titre de section (H2)</option>
          <option value="h3">Sous-titre (H3)</option>
          <option value="h4">Petit titre (H4)</option>
        </select>
        <Separateur />
        <Outil titre="Gras (Ctrl+B)" actif={etat?.gras} desactive={off} onClick={() => c().toggleBold().run()}>
          <path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />
        </Outil>
        <Outil titre="Italique (Ctrl+I)" actif={etat?.italique} desactive={off} onClick={() => c().toggleItalic().run()}>
          <path d="M19 4h-9M14 20H5M15 4 9 20" />
        </Outil>
        <Outil titre="Souligné (Ctrl+U)" actif={etat?.souligne} desactive={off} onClick={() => c().toggleUnderline().run()}>
          <path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" />
        </Outil>
        <Outil titre="Barré" actif={etat?.barre} desactive={off} onClick={() => c().toggleStrike().run()}>
          <path d="M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6M4 12h16" />
        </Outil>
        <div className="relative">
          <Outil titre="Lien"actif={etat?.lien || lienOuvert} desactive={off} onClick={() => setLienOuvert((o) => !o)}>
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </Outil>
          {lienOuvert && editor && <PopoverLien editor={editor} urlSite={urlSite} onFermer={() => setLienOuvert(false)} />}
        </div>
        <Separateur />
        <Outil titre="Liste à puces" actif={etat?.puces} desactive={off} onClick={() => c().toggleBulletList().run()}>
          <path d="M9 6h11M9 12h11M9 18h11" />
          <circle cx="4.5" cy="6" r="1" fill="currentColor" />
          <circle cx="4.5" cy="12" r="1" fill="currentColor" />
          <circle cx="4.5" cy="18" r="1" fill="currentColor" />
        </Outil>
        <Outil titre="Liste numérotée" actif={etat?.numeros} desactive={off} onClick={() => c().toggleOrderedList().run()}>
          <path d="M10 6h10M10 12h10M10 18h10M4 4h1v4M4 8h2M4 14.5a1.5 1.5 0 0 1 3 0c0 1.5-3 2-3 3.5h3" />
        </Outil>
        <Outil titre="Citation / encadré" actif={etat?.citation} desactive={off} onClick={() => c().toggleBlockquote().run()}>
          <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1z" />
          <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
        </Outil>
        <Separateur />
        <Outil titre="Insérer une image" desactive={off} onClick={onImage}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" />
        </Outil>
        <Outil titre="Insérer un tableau" actif={etat?.tableau} desactive={off} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
        </Outil>
        <Outil titre="Bloc question / réponse (FAQ dépliable)" desactive={off} onClick={() => c().setDetails().run()}>
          <path d="m6 9 6 6 6-6" />
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </Outil>
        <Outil titre="Séparateur" desactive={off} onClick={() => c().setHorizontalRule().run()}>
          <path d="M3 12h18" />
        </Outil>
        <Outil titre="Effacer la mise en forme" desactive={off} onClick={() => c().unsetAllMarks().clearNodes().run()}>
          <path d="M4 7V4h16v3M5 20h6M13 4 8 20M15 15l5 5M20 15l-5 5" />
        </Outil>
        <div className="ml-auto">
          <button
            type="button"
            onClick={onSource}
            disabled={!editor}
            aria-pressed={modeSource}
            className={`h-8 rounded-md px-2.5 font-mono text-xs font-semibold transition-colors ${modeSource ? "bg-ink text-white" : "text-ink/60 hover:bg-ink/5 hover:text-ink"}`}
            title="Afficher / modifier le code HTML"
          >
            &lt;/&gt; HTML
          </button>
        </div>
      </div>

      {etat?.tableau && !modeSource && (
        <div className="flex flex-wrap items-center gap-1 border-t border-line bg-surface/70 px-3 py-1.5 text-xs">
          <span className="mr-1 font-semibold text-ink/60">Tableau :</span>
          {(
            [
              ["+ ligne", () => c().addRowAfter().run()],
              ["– ligne", () => c().deleteRow().run()],
              ["+ colonne", () => c().addColumnAfter().run()],
              ["– colonne", () => c().deleteColumn().run()],
              ["En-tête", () => c().toggleHeaderRow().run()],
              ["Supprimer le tableau", () => c().deleteTable().run()],
            ] as const
          ).map(([l, f]) => (
            <button key={l} type="button" onClick={f} className="rounded px-2 py-1 font-medium text-ink/75 hover:bg-white hover:text-ink">
              {l}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Outil({ titre, actif, desactive, onClick, children }: { titre: string; actif?: boolean; desactive?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={titre}
      aria-label={titre}
      aria-pressed={actif}
      disabled={desactive}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-md transition-colors disabled:opacity-30 ${
        actif ? "bg-brand-soft text-brand" : "text-ink/70 hover:bg-ink/5 hover:text-ink"
      }`}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

const Separateur = () => <span className="mx-1 h-5 w-px bg-line" aria-hidden />;

function PopoverLien({ editor, urlSite, onFermer }: { editor: Editor; urlSite: string; onFermer: () => void }) {
  const actuel = editor.getAttributes("link") as { href?: string; target?: string };
  const [href, setHref] = useState(actuel.href ?? "");
  const [nouvelOnglet, setNouvelOnglet] = useState(actuel.target === "_blank");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const valider = () => {
    const url = href.trim();
    if (!url) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return onFermer();
    }
    // Lien vers le site : chemin relatif ; lien externe : https par défaut
    let final = url.startsWith(urlSite) ? url.slice(urlSite.length) || "/" : url;
    if (!/^(\/|#|https?:|mailto:|tel:)/.test(final)) final = `https://${final}`;
    const externe = /^https?:/.test(final);
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: final, target: nouvelOnglet ? "_blank" : null, rel: externe ? "noopener noreferrer" : null })
      .run();
    onFermer();
  };

  return (
    <div className="absolute top-full left-0 z-20 mt-1 w-80 rounded-xl border border-line bg-white p-3 shadow-lg">
      <label htmlFor="lien-href" className="label">
        Adresse du lien
      </label>
      <input
        id="lien-href"
        ref={input}
        value={href}
        onChange={(e) => setHref(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            valider();
          }
          if (e.key === "Escape") onFermer();
        }}
        placeholder="/blog/autre-article ou https://…"
        className="field"
      />
      <label className="mt-2 flex items-center gap-2 text-xs text-ink/80">
        <input type="checkbox" checked={nouvelOnglet} onChange={(e) => setNouvelOnglet(e.target.checked)} className="size-3.5" />
        Ouvrir dans un nouvel onglet
      </label>
      <div className="mt-3 flex justify-end gap-2">
        {actuel.href && (
          <button
            type="button"
            className="btn-ghost mr-auto px-2 text-xs text-red-600"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              onFermer();
            }}
          >
            Retirer le lien
          </button>
        )}
        <button type="button" className="btn-ghost px-3 text-xs" onClick={onFermer}>
          Annuler
        </button>
        <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={valider}>
          Appliquer
        </button>
      </div>
    </div>
  );
}
