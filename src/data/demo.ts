import { tribunaux } from "@/data/referentiel";
import type { Abonne, Vendeur, Vente } from "@/lib/types";

// Données de démonstration (fictives) : à remplacer par l'API / la base de données.
// Générées de façon déterministe pour que les listes restent stables d'un rendu à l'autre.

function aleatoire(graine: number) {
  let s = graine;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const r = aleatoire(42);
const choisir = <T,>(liste: readonly T[]) => liste[Math.floor(r() * liste.length)];
const chiffres = (n: number) => Array.from({ length: n }, () => Math.floor(r() * 10)).join("");
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const villes = [
  { cp: "75008", ville: "Paris" },
  { cp: "69003", ville: "Lyon" },
  { cp: "13006", ville: "Marseille" },
  { cp: "33000", ville: "Bordeaux" },
  { cp: "31000", ville: "Toulouse" },
  { cp: "44000", ville: "Nantes" },
  { cp: "59000", ville: "Lille" },
  { cp: "67000", ville: "Strasbourg" },
  { cp: "06000", ville: "Nice" },
  { cp: "94000", ville: "Créteil" },
  { cp: "92100", ville: "Boulogne-Billancourt" },
  { cp: "35000", ville: "Rennes" },
  { cp: "14000", ville: "Caen" },
  { cp: "21000", ville: "Dijon" },
  { cp: "34000", ville: "Montpellier" },
  { cp: "37000", ville: "Tours" },
  { cp: "45000", ville: "Orléans" },
  { cp: "76000", ville: "Rouen" },
];

const noms = [
  "MARTIN", "BERNARD", "THOMAS", "PETIT", "ROBERT", "RICHARD", "DURAND", "DUBOIS", "MOREAU", "LAURENT",
  "SIMON", "MICHEL", "LEFEBVRE", "LEROY", "ROUX", "DAVID", "BERTRAND", "MOREL", "FOURNIER", "GIRARD",
  "BONNET", "DUPONT", "LAMBERT", "FONTAINE", "ROUSSEAU", "VINCENT", "MULLER", "LEFEVRE", "FAURE", "ANDRE",
  "MERCIER", "BLANC", "GUERIN", "BOYER", "GARNIER", "CHEVALIER", "FRANCOIS", "LEGRAND", "GAUTHIER", "GARCIA",
];
const prenomsH = ["Jean", "Pierre", "Nicolas", "Julien", "Thomas", "Antoine", "Philippe", "Laurent", "Hugo", "Paul"];
const prenomsF = ["Marie", "Camille", "Sophie", "Isabelle", "Claire", "Julie", "Nathalie", "Emma", "Léa", "Anne"];

function personne() {
  const femme = r() < 0.5;
  return { femme, nom: choisir(noms), prenom: choisir(femme ? prenomsF : prenomsH) };
}

// ---------------------------------------------------------------- Abonnés

export const abonnes: Abonne[] = Array.from({ length: 566 }, (_, i) => {
  const p = personne();
  const lieu = choisir(villes);
  const fin = new Date(Date.UTC(2026, 0, 1) + Math.floor(r() * 900) * 86_400_000);
  const debut = new Date(fin.getTime() - 365 * 86_400_000);
  return {
    id: 1000 + i,
    civilite: r() < 0.06 ? "" : p.femme ? "Mme" : "M.",
    nom: p.nom,
    prenom: p.prenom,
    codePostal: lieu.cp,
    ville: lieu.ville,
    email: `${sansAccent(p.prenom)}.${sansAccent(p.nom)}${i}@exemple.fr`,
    telephone: `06${chiffres(8)}`,
    inscritLe: debut.toISOString().slice(0, 10),
    finAbonnement: fin.toISOString().slice(0, 10),
    formule: choisir(["L'Essentiel", "Investisseur", "Professionnel"]),
  };
});

// ---------------------------------------------------------------- Vendeurs

const structures: Record<Vendeur["type"], (p: ReturnType<typeof personne>) => string> = {
  Avocat: (p) => (r() < 0.2 ? `S.C.P ${p.nom}, ${choisir(noms)} et associés` : `Maître ${p.nom} ${p.prenom}`),
  Notaire: (p) => `Office notarial ${p.nom}`,
  Domaine: () => `Direction de l'immobilier de l'État – ${choisir(villes).ville}`,
  Particulier: (p) => `${p.prenom} ${p.nom}`,
  "Agence immobilière": (p) => `Agence ${p.nom} Immobilier`,
  "Commissaire de justice": (p) => `SELARL ${p.nom} Commissaires de justice`,
  "Administrateur judiciaire": (p) => `Maître ${p.nom} ${p.prenom}, administrateur judiciaire`,
  "Mandataire judiciaire": (p) => `Maître ${p.nom} ${p.prenom}, mandataire judiciaire`,
};

const effectifs: Record<Vendeur["type"], number> = {
  Avocat: 7440,
  Notaire: 312,
  Domaine: 24,
  Particulier: 58,
  "Agence immobilière": 87,
  "Commissaire de justice": 143,
  "Administrateur judiciaire": 41,
  "Mandataire judiciaire": 66,
};

let prochainId = 1;
export const vendeurs: Vendeur[] = Object.entries(effectifs).flatMap(([type, n]) =>
  Array.from({ length: n }, () => {
    const p = personne();
    const lieu = choisir(villes);
    const id = prochainId;
    prochainId += 1 + Math.floor(r() * 3);
    const t = type as Vendeur["type"];
    const nom = structures[t](p);
    const tribunal = tribunaux.find((x) => x.code === sansAccent(lieu.ville).toUpperCase().replace(/-/g, " "));
    return {
      id,
      type: t,
      nom,
      ...(t === "Particulier"
        ? { prenom: p.prenom, nomFamille: p.nom }
        : t === "Avocat" || t.endsWith("judiciaire") || t === "Notaire" || t === "Commissaire de justice"
          ? {
              titre: "Maître",
              prenom: p.prenom,
              nomFamille: p.nom,
              qualite: t === "Avocat" ? `${p.femme ? "Avocate" : "Avocat"} au Barreau de ${lieu.ville}` : t,
              cabinet: nom.startsWith("Maître") ? undefined : nom,
              tribunalCode: tribunal?.code,
            }
          : { cabinet: nom }),
      adresse: `${1 + Math.floor(r() * 120)} ${choisir(["rue", "avenue", "boulevard", "place"])} ${choisir(["de la République", "Victor Hugo", "du Palais", "Gambetta", "Foch", "Pasteur"])}`,
      codePostal: lieu.cp,
      ville: lieu.ville.toUpperCase(),
      telephone: `0${1 + Math.floor(r() * 5)}${chiffres(8)}`,
      email: `contact@${sansAccent(p.nom)}-${type === "Avocat" ? "avocats" : "pro"}.fr`,
      temporaire: r() < 0.03,
    };
  }),
);

// ---------------------------------------------------------------- Ventes

const avocats = vendeurs.filter((v) => v.type === "Avocat");
const journaux = ["Affiches Parisiennes", "Les Nouvelles Publications", "Tout Lyon", "Petites Affiches des Alpes-Maritimes"];

type Gabarit = Pick<Vente, "titre" | "typeBien" | "surface" | "description" | "miseAPrix"> & {
  cp: string;
  ville: string;
  tribunal: string;
  date: string;
};

const gabarits: Gabarit[] = [
  { titre: "UN LOCAL à usage commercial", typeBien: "Biens à usage commercial", surface: 20.27, description: "Bâtiment A, rez-de-chaussée, hall d'entrée à droite.", miseAPrix: 35000, cp: "94130", ville: "Nogent-sur-Marne", tribunal: "CRETEIL", date: "2026-11-26" },
  { titre: "UN LOCAL COMMERCIAL", typeBien: "Biens à usage commercial", surface: 341.68, description: "Entièrement en travaux, rez-de-chaussée et sous-sol.", miseAPrix: 700000, cp: "75001", ville: "Paris", tribunal: "PARIS", date: "2026-11-19" },
  { titre: "UN STUDIO", typeBien: "Appartement", surface: 29.62, description: "Bâtiment B, 1er étage : entrée, pièce principale, cuisine, salle d'eau.", miseAPrix: 30000, cp: "14160", ville: "Dives-sur-Mer", tribunal: "LISIEUX", date: "2026-11-19" },
  { titre: "UNE MAISON D'HABITATION", typeBien: "Maison", surface: 112, description: "Sur sous-sol, 4 pièces principales, jardin de 650 m².", miseAPrix: 90000, cp: "33500", ville: "Libourne", tribunal: "LIBOURNE", date: "2026-11-20" },
  { titre: "UN APPARTEMENT de 3 pièces", typeBien: "Appartement", surface: 64.3, description: "Au 4e étage avec ascenseur, cave et parking.", miseAPrix: 120000, cp: "69003", ville: "Lyon", tribunal: "LYON", date: "2026-11-26" },
  { titre: "UN TERRAIN À BÂTIR", typeBien: "Terrain", surface: 1200, description: "Parcelle cadastrée section AB n° 112, viabilisée.", miseAPrix: 25000, cp: "43000", ville: "Le Puy-en-Velay", tribunal: "LE PUY EN VELAY", date: "2026-12-03" },
  { titre: "UN IMMEUBLE DE RAPPORT", typeBien: "Immeuble", surface: 420, description: "Six logements, dont quatre loués.", miseAPrix: 380000, cp: "58000", ville: "Nevers", tribunal: "NEVERS", date: "2026-12-03" },
  { titre: "UN EMPLACEMENT DE STATIONNEMENT", typeBien: "Stationnement", description: "Au 2e sous-sol de la résidence.", miseAPrix: 5000, cp: "06000", ville: "Nice", tribunal: "NICE", date: "2026-12-10" },
  { titre: "UNE MAISON avec dépendances", typeBien: "Maison", surface: 156, description: "Corps de ferme rénové, grange et terrain de 3 000 m².", miseAPrix: 145000, cp: "50200", ville: "Coutances", tribunal: "COUTANCES", date: "2026-10-22" },
  { titre: "UN APPARTEMENT de 2 pièces", typeBien: "Appartement", surface: 41.2, description: "Au 2e étage, balcon, cave.", miseAPrix: 60000, cp: "02000", ville: "Laon", tribunal: "LAON", date: "2026-10-22" },
  { titre: "UN LOCAL D'ACTIVITÉ", typeBien: "Biens à usage commercial", surface: 210, description: "Entrepôt et bureaux, accès poids lourds.", miseAPrix: 150000, cp: "01130", ville: "Nantua", tribunal: "BOURG EN BRESSE", date: "2026-10-29" },
  { titre: "UNE PROPRIÉTÉ VITICOLE", typeBien: "Biens à usage agricole", surface: 54000, description: "Chai, maison de maître et 5,4 ha de vignes AOC.", miseAPrix: 650000, cp: "33330", ville: "Saint-Émilion", tribunal: "LIBOURNE", date: "2026-10-29" },
];

export const ventes: Vente[] = gabarits.map((g, i) => {
  const avocat = avocats[(i * 37) % avocats.length];
  const passee = g.date < "2026-11-06";
  return {
    id: 166704 - i * 23,
    titre: g.titre,
    typeBien: g.typeBien,
    surface: g.surface,
    description: g.description,
    adresse: `${3 + i * 7} rue ${choisir(["du Marché", "des Écoles", "de Paris", "Jean Jaurès", "de la Gare"])}`,
    codePostal: g.cp,
    ville: g.ville,
    tribunalCode: g.tribunal,
    lieuVente: `Tribunal judiciaire – salle des criées`,
    dateVente: g.date,
    heureVente: "14:00",
    miseAPrix: g.miseAPrix,
    journal: choisir(journaux),
    vendeurIds: [avocat.id],
    visible: !passee,
    ...(passee && i % 2 === 0
      ? { resultat: "Vente adjugée à" as const, prixAdjudication: Math.round(g.miseAPrix * 1.6), avocatAdjudicataireId: avocats[i + 5].id }
      : passee
        ? { resultat: "Carence d'enchères" as const }
        : {}),
    documents: ["Procès-verbal descriptif.pdf", "Cahier des conditions de vente.pdf"],
    justificatif: i % 3 === 0 ? "Justificatif de parution.pdf" : undefined,
    saisiPar: choisir(["m.menguy", "c.dupont", "a.martin"]),
    dateSaisie: "2026-10-05",
  };
});

export { journaux };
