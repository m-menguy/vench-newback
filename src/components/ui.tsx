import type { ReactNode } from "react";

/** Champ de formulaire avec libellé */
export function Champ({ label, htmlFor, children, className = "" }: { label: string; htmlFor?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Bandeau de confirmation / d'erreur */
export function Message({ type = "succes", children }: { type?: "succes" | "erreur" | "info"; children: ReactNode }) {
  const styles = {
    succes: "border-emerald-200 bg-emerald-50 text-emerald-800",
    erreur: "border-red-200 bg-red-50 text-red-800",
    info: "border-brand/30 bg-brand-soft text-ink",
  }[type];
  return (
    <p role={type === "erreur" ? "alert" : "status"} className={`mb-6 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </p>
  );
}

/** En-tête de page : titre + actions à droite */
export function EntetePage({ titre, children }: { titre: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="page-title">{titre}</h1>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

export const th = "px-4 py-3 text-left text-xs font-semibold tracking-wide whitespace-nowrap text-ink/60 uppercase";
export const td = "px-4 py-3.5 align-middle";

export function IconeModifier() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function IconeRecherche() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
