import { Message } from "@/components/ui";

const textes: Record<string, string> = {
  publie: "L'article est publié sur le site.",
  programme: "L'article est programmé : il paraîtra automatiquement à la date prévue.",
  brouillon: "Le brouillon est enregistré.",
  enregistre: "Les modifications sont enregistrées.",
  depublie: "L'article est retiré du site et repasse en brouillon.",
  duplique: "Copie créée en brouillon : modifiez-la puis publiez-la.",
  supprime: "L'article a été supprimé.",
  restaure: "La version choisie a été restaurée.",
};

/** Bandeaux de retour après une action (?ok=…) et alerte si le site n'a pas pu être prévenu (?synchro=…) */
export function MessagesBlog({ ok, synchro }: { ok?: string | string[]; synchro?: string | string[] }) {
  return (
    <>
      {typeof ok === "string" && textes[ok] && <Message>{textes[ok]}</Message>}
      {typeof synchro === "string" && <Message type="info">{synchro}</Message>}
    </>
  );
}
