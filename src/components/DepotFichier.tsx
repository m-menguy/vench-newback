"use client";

import { useRef, useState } from "react";

const ACCEPTES = ".jpg,.jpeg,.png,.pdf";

/**
 * Zone de dépôt (glisser-déposer ou parcourir). Le fichier est porté par un <input type="file" name={name}>
 * pour être envoyé avec le formulaire parent.
 */
export function DepotFichier({ name = "fichier", onChange }: { name?: string; onChange?: (f: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [fichier, setFichier] = useState<File | null>(null);
  const [survol, setSurvol] = useState(false);

  const choisir = (f: File | null) => {
    setFichier(f);
    onChange?.(f);
  };

  return (
    <div>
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
          const f = e.dataTransfer.files[0];
          if (!f || !input.current) return;
          const dt = new DataTransfer();
          dt.items.add(f);
          input.current.files = dt.files;
          choisir(f);
        }}
        className={`flex min-h-52 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
          survol ? "border-brand bg-brand-soft" : "border-brand/40 bg-white hover:border-brand hover:bg-brand-soft/50"
        }`}
      >
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="text-brand" aria-hidden>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M12 18v-6M9 15l3-3 3 3" />
        </svg>
        {fichier ? (
          <p className="text-sm">
            <span className="font-semibold">{fichier.name}</span>
            <span className="text-muted"> · {(fichier.size / 1024).toFixed(0)} Ko</span>
          </p>
        ) : (
          <p className="text-sm text-ink/70">
            Glissez-déposez votre document ou <span className="font-medium text-brand underline underline-offset-2">parcourez</span>
          </p>
        )}
        <p className="text-xs text-muted">Formats acceptés : jpg, png, pdf</p>
      </div>
      <input
        ref={input}
        type="file"
        name={name}
        accept={ACCEPTES}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => choisir(e.target.files?.[0] ?? null)}
      />
      {fichier && (
        <button
          type="button"
          className="mt-2 text-xs text-muted underline underline-offset-2 hover:text-ink"
          onClick={() => {
            if (input.current) input.current.value = "";
            choisir(null);
          }}
        >
          Retirer le fichier
        </button>
      )}
    </div>
  );
}
