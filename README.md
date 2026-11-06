# Vench — back office

Nouveau back office de Vench, même stack et même charte que le front (`vench-newfront`) :
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, police Libre Franklin, orange `#ef7d00`.

```bash
npm install
npm run dev      # http://localhost:3001 (le front tourne sur 3000)
npm run build
npm run lint
```

Connexion : n'importe quel identifiant + mot de passe `demo` en développement.
En production, définir `BACKOFFICE_MOT_DE_PASSE` (sinon aucune connexion n'est possible).

## Écrans

| Menu | Route | Contenu |
| --- | --- | --- |
| Ventes | `/ventes/generer` | Génération par IA : dépôt d'un document ou texte collé |
| | `/ventes/saisir` | Choix des vendeurs / mandataires puis formulaire complet (`?id=` pour modifier) |
| | `/ventes/rechercher` | Filtres, tableau triable, actions Modifier / Documents / Justificatif |
| | `/ventes/resultat` | 1. date → 2. vente → 3. résultat et prix → 4. avocat adjudicataire |
| Abonnés | `/abonnes`, `/abonnes/[id]` | Recherche, actifs / expirés, tri, pagination, fiche |
| Vendeurs | `/vendeurs/[type]` | Avocats, notaires, domaines, particuliers, agences, commissaires, administrateurs, mandataires ; fiche, création, transfert |
| Extraction | `/extraction` | Export CSV des ventes (colonnes au choix) et des abonnés |
| Anonymisation | `/anonymisation` | Dépôt d'un document à anonymiser |
| ⚙ | `/parametres` | Compte, référentiels |

## Structure

```
src/
  app/(bo)/            Pages du back office (en-tête commun)
  app/connexion/       Connexion
  app/actions.ts       Server Actions — enregistrements simulés, points TODO à brancher sur l'API
  proxy.ts             Redirige vers /connexion sans session
  components/          Header, SousMenu, Pagination, DepotFichier, ChoixVendeur, ui
  data/                Référentiel (copié du front) + données de démo fictives
  lib/donnees.ts       Couche d'accès aux données — point unique à remplacer par l'API
  lib/extraction.ts    Colonnes et génération des CSV
```

## À faire

- Brancher `src/lib/donnees.ts` et les `TODO` de `src/app/actions.ts` sur l'API / la base.
- Authentification réelle (le cookie de session actuel n'est ni signé ni vérifié côté serveur).
- Services IA (génération de vente, anonymisation) et stockage des documents.
