# Vench — back office

Nouveau back office de Vench, même stack et même charte que le front (`vench-newfront`) :
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, titres en Source Serif 4, texte et interface en Inter, orange `#ef7d00`.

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
| Blog | `/blog` | Articles : onglets par état (publiés, programmés, brouillons), recherche, filtres, publier / dépublier, dupliquer, supprimer |
| | `/blog/nouveau`, `/blog/[id]` | Éditeur : texte riche (Tiptap) ou HTML, adresse, publication immédiate ou programmée, catégorie, couverture, extrait, SEO (aperçu Google), aperçu sur le site |
| | `/blog/[id]/historique` | 20 dernières versions, restauration |
| | `/blog/categories` | Création, modification, ordre, suppression |
| | `/blog/medias` | Médiathèque : glisser-déposer, conversion WebP, texte alternatif |
| ⚙ | `/parametres` | Compte, référentiels |

## CMS du blog

Les articles du blog du site public sont gérés ici. Stockage : fichiers JSON dans `donnees/blog/` (hors git, créés au
premier lancement à partir des 51 articles importés de l'ancien site, `src/data/blog/`) ; les images de la médiathèque
dans `donnees/blog/medias/`. Pour passer à une base de données, seul `src/lib/blog/stockage.ts` est à remplacer.
En production, `donnees/` doit être sur un disque persistant (sinon : base de données + stockage objet).

Le site lit le blog via l'API publique du back office :

| Route | Contenu |
| --- | --- |
| `GET /api/public/blog/articles?categorie=&limite=&contenu=1` | Articles publiés |
| `GET /api/public/blog/articles/[slug]` | Article + 3 articles liés (`?apercu=1` + clé : brouillons) |
| `GET /api/public/blog/categories` | Catégories et nombre d'articles |
| `GET /medias/[fichier]` | Images de la médiathèque (aussi servies par le site sous `/medias/`) |

À chaque publication, modification ou suppression, le back office appelle `POST {site}/api/revalidation` : le site
vide son cache et affiche la nouvelle version immédiatement. Le bouton « Aperçu sur le site » ouvre l'article en mode
brouillon (lien signé, valable une heure).

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_URL_SITE` | Adresse du site public (`http://localhost:3000` par défaut) |
| `CMS_SECRET` | Secret partagé avec le site (clé d'API, revalidation, signature des aperçus) ; `vench-cms-dev` en développement |
| `CMS_DOSSIER` | Dossier des données du blog (`donnees/blog` par défaut) |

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
  lib/blog/            CMS du blog : modèle, stockage, requêtes, intégration avec le site
  app/(bo)/blog/       Écrans du CMS et Server Actions (actions.ts)
  app/api/public/      API publique lue par le site
  components/blog/     Éditeur de texte riche, médiathèque
```

## À faire

- Brancher `src/lib/donnees.ts` et les `TODO` de `src/app/actions.ts` sur l'API / la base.
- Authentification réelle (le cookie de session actuel n'est ni signé ni vérifié côté serveur).
- Services IA (génération de vente, anonymisation) et stockage des documents.
