"use client";

import { useRouter } from "next/navigation";

/** Liste déroulante pour passer directement d'un tribunal à l'autre */
export function ChoixTribunal({ actuel, options }: { actuel: string; options: { slug: string; nom: string }[] }) {
  const router = useRouter();
  return (
    <div className="mb-6 flex max-w-xl items-center gap-4">
      <label htmlFor="choixTribunal" className="label mb-0 shrink-0">
        Tribunal
      </label>
      <select id="choixTribunal" value={actuel} onChange={(e) => router.push(`/tribunaux/${e.target.value}`)} className="field">
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.nom}
          </option>
        ))}
      </select>
    </div>
  );
}
