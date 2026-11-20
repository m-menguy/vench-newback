import type { TypeDeBien } from "@/data/referentiel";

/** Catégories de vendeurs / mandataires gérées par le back office */
export const typesVendeur = [
  { slug: "avocats", type: "Avocat", libelle: "Avocats", singulier: "avocat" },
  { slug: "notaires", type: "Notaire", libelle: "Notaires", singulier: "notaire" },
  { slug: "domaines", type: "Domaine", libelle: "Domaines", singulier: "domaine" },
  { slug: "particuliers", type: "Particulier", libelle: "Particuliers", singulier: "particulier" },
  { slug: "agences", type: "Agence immobilière", libelle: "Agences immobilières", singulier: "agence" },
  { slug: "commissaires", type: "Commissaire de justice", libelle: "Commissaires de justice", singulier: "commissaire" },
  {
    slug: "administrateurs",
    type: "Administrateur judiciaire",
    libelle: "Administrateurs judiciaires",
    singulier: "administrateur",
  },
  { slug: "mandataires", type: "Mandataire judiciaire", libelle: "Mandataires judiciaires", singulier: "mandataire" },
] as const;

export type TypeVendeur = (typeof typesVendeur)[number]["type"];
export type SlugVendeur = (typeof typesVendeur)[number]["slug"];

export type Vendeur = {
  id: number;
  type: TypeVendeur;
  /** Nom affiché dans les listes (cabinet ou « Titre NOM Prénom ») */
  nom: string;
  /** Informations personnelles du contact */
  titre?: string;
  qualite?: string;
  prenom?: string;
  nomFamille?: string;
  fax?: string;
  /** Cabinet */
  tribunalCode?: string;
  cabinet?: string;
  adresse: string;
  codePostal: string;
  ville: string;
  telephone?: string;
  email?: string;
  siteWeb?: string;
  observations?: string;
  /** Fiche créée à la volée lors d'une saisie, à valider */
  temporaire: boolean;
  /** Widget des ventes activé sur le site du vendeur */
  widget?: boolean;
};

export const resultatsVente = [
  "Vente adjugée à",
  "Carence d'enchères",
  "Vente reportée",
  "Vente radiée",
  "Vente surenchérie",
  "Vente amiable autorisée",
] as const;
export type ResultatVente = (typeof resultatsVente)[number];

export type Vente = {
  id: number;
  titre: string;
  typeBien: TypeDeBien;
  surface?: number;
  description: string;
  adresse: string;
  codePostal: string;
  ville: string;
  tribunalCode: string;
  /** Lieu de l'audience, ex. « TJ de Créteil – salle 2 » */
  lieuVente: string;
  /** Date ISO AAAA-MM-JJ */
  dateVente: string;
  heureVente: string;
  miseAPrix: number;
  journal?: string;
  vendeurIds: number[];
  /** Annonce publiée sur le site */
  visible: boolean;
  resultat?: ResultatVente;
  prixAdjudication?: number;
  avocatAdjudicataireId?: number;
  documents: string[];
  justificatif?: string;
  saisiPar: string;
  /** Date ISO AAAA-MM-JJ */
  dateSaisie: string;
};

export type Abonne = {
  id: number;
  civilite: "M." | "Mme" | "";
  nom: string;
  prenom: string;
  codePostal: string;
  ville: string;
  email: string;
  telephone: string;
  /** Date ISO AAAA-MM-JJ */
  inscritLe: string;
  /** Date ISO AAAA-MM-JJ */
  finAbonnement: string;
  formule: string;
};
