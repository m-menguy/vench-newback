import { etatsArticle, type EtatArticle } from "@/lib/blog/types";

export function BadgeEtat({ etat, className = "" }: { etat: EtatArticle; className?: string }) {
  const { libelle, classes } = etatsArticle[etat];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${classes} ${className}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {libelle}
    </span>
  );
}
