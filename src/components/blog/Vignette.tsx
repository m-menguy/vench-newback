/* eslint-disable @next/next/no-img-element -- images servies par le site public ou la médiathèque (réécritures), sans optimisation */

/** Miniature d'image d'article (ou motif de la marque à défaut) */
export function Vignette({ src, alt = "", className = "" }: { src?: string; alt?: string; className?: string }) {
  return (
    <span className={`relative block overflow-hidden bg-gradient-to-br from-brand-soft via-brand-soft/60 to-white ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        <img src="/img/logo.svg" alt="" className="absolute inset-0 m-auto w-1/2 opacity-20" />
      )}
    </span>
  );
}
