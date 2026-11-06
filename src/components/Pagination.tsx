import Link from "next/link";

/** Pagination par liens : conserve les autres paramètres de recherche. */
export function Pagination({
  page,
  pages,
  chemin,
  params,
}: {
  page: number;
  pages: number;
  chemin: string;
  params: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;
  const url = (p: number) => {
    const sp = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1]));
    if (p > 1) sp.set("page", String(p));
    else sp.delete("page");
    const qs = sp.toString();
    return qs ? `${chemin}?${qs}` : chemin;
  };
  const debut = Math.max(1, Math.min(page - 2, pages - 4));
  const numeros = Array.from({ length: Math.min(5, pages) }, (_, i) => debut + i);
  const base = "grid h-9 min-w-9 place-items-center rounded-md px-2 text-sm transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center gap-1">
      {page > 1 && (
        <>
          <Link href={url(1)} className={`${base} text-ink/70 hover:bg-ink/5`} aria-label="Première page">«</Link>
          <Link href={url(page - 1)} className={`${base} text-ink/70 hover:bg-ink/5`} aria-label="Page précédente">‹</Link>
        </>
      )}
      {numeros.map((n) => (
        <Link
          key={n}
          href={url(n)}
          aria-current={n === page ? "page" : undefined}
          className={`${base} ${n === page ? "bg-brand font-semibold text-white" : "text-ink/70 hover:bg-ink/5"}`}
        >
          {n}
        </Link>
      ))}
      {page < pages && (
        <>
          <Link href={url(page + 1)} className={`${base} text-ink/70 hover:bg-ink/5`} aria-label="Page suivante">›</Link>
          <Link href={url(pages)} className={`${base} text-ink/70 hover:bg-ink/5`} aria-label="Dernière page">»</Link>
        </>
      )}
      <span className="ml-3 text-sm text-muted">
        Page {page} sur {pages}
      </span>
    </nav>
  );
}
