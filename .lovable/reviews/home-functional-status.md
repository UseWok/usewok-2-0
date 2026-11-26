# UseWok Home — état vérifié

## Réalisé
- Icône circulaire jointe : `public/favicon-usewok.png`, branchée sur les pages sauvegardées et les pages React, sans remplacement des logos dans les pages.
- Boutons Workspace « Choose this pack » : rayon 14 → 16 px uniquement.
- Calcul commun des réponses réellement échantillonnées : mentions par réponse, visibilité, Share of Voice commun avec concurrents, positions classées, sentiment avec preuve, citations vérifiées du domaine, dernier prompt et modèle réel.
- Heures sans observations : valeur `null`, distincte des observations à zéro.
- Conversion exacte : €0,01 → 0,465 crédits ; débit final complet avec solde disponible limité à zéro.
- Ancien appel Workspace via Lovable désactivé : aucun remplacement implicite du fournisseur demandé. L’endpoint retourne une indisponibilité explicite.

## Vérifications
- 30 tests réussis, dont 16 sur la nouvelle fondation ; contrôles d’accès fermé et connexion autorisée conservés.
- Dernier contrôle automatique : build OK.
- Page publique : HTTP 200, favicon vers le nouveau fichier ; image HTTP 200.
- Contrôle connecté tenté avec la session du demandeur : redirection vers Login, donc aucun rendu authentifié, chargement Workspace ou arrondi visible vérifié. Les timings de la page de connexion ne sont pas présentés comme mesures Workspace.

## Non terminé / blocages
- Aucun secret ni connexion de fournisseur IA externe trouvé dans ce projet. Nom du fournisseur demandé ; aucune valeur privée sollicitée en chat.
- Plafond de coût du scan demandé ; aucune inference externe lancée. **Coût API de cette intervention : zéro appel.** Tarifs, conversion de devises, modèles Qwen 3.7 Flash / Gemini 3.8 Flash et recherche web non vérifiés.
- Pipeline persistant, reprise, idempotence, scan gratuit, limites des concurrents selon packs, recherche de concurrent, surveillance payante et déclenchement onboarding à cinq secondes non implémentés.
- Helpers de calcul non connectés à Home ni à une nouvelle base de résultats. Données démo encore présentes.
- Historique sécurisé existant non modifié. Ledger, débit atomique, concurrence et soldes client non implémentés ; les fonctions exactes seules ne constituent pas une comptabilité déployée.
- Progression réelle et accès conditionné au scan non branchés. Restriction client existante inchangée et toujours fermée.
- Performance Workspace non corrigée : pas de mesure authentifiée fiable obtenue ; aucun cache privé ni faux contournement ajouté.
- Landing ne contient pas de cartes de packs ; la page Pricing a Starter, Pro, Business, pas Growth. Correspondance demandée avant modification des descriptions ; noms/prix inchangés.
- Aucun scan réel, test chat payant, test d’épuisement/concurrence en base ou test cinq secondes navigateur effectué.

## Fichiers
`public/favicon-usewok.png`, `src/lib/static-page.ts`, `src/routes/__root.tsx`, `src/routes/workspace.tsx`, `src/routes/api/ai-chat.ts`, `src/lib/workspace-metrics.ts`, `src/lib/workspace-credit-math.ts`, `src/test/workspace-foundation.test.ts`, `AGENTS.md`, `roadmap.md`.

Aucune publication, aucun paiement, aucune ouverture client ni modification de l’ancien projet ou des données de production.