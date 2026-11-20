/** Emplacement du logo du vendeur (pictogramme générique tant qu'aucun logo n'est téléversé) */
export function LogoVendeur() {
  return (
    <div className="grid size-24 place-items-center rounded-2xl border border-line bg-surface text-ink/40" aria-hidden>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01" />
      </svg>
    </div>
  );
}
