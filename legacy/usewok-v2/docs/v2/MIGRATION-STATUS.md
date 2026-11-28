# UseWok V2 — état réel de la migration (24 nov. 2026)

## Fait et vérifié
- Compilation de production rétablie : `vite.config.js` d'origine (prérendu articles/annuaires, MCP, SEO privé) restauré ; scripts `build`, `build:dev`, `preview` réactivés. `vite build` réussit (vérifié).
- Aucune adresse 127.0.0.1:8767 / 5173 dans le bundle compilé (vérifié par recherche dans `dist`).
- Pages de prévisualisation V2 (`/__dev/...`) limitées au mode développement.
- Config locale V2 conservée pour référence : `docs/v2/vite.v2-local.config.js` (hors bundle).
- Tests SEO/prérendu : 17/17 passent.

## Non fait (bloquants réels)
1. Pages publiques V2 (`public/*.html`) : ce sont des copies enregistrées de trendtrack.io (commentaire `saved from url` en tête) qui dépendent de `/api/site-config` (serveur Python). Elles doivent être reconstruites en React UseWok d'origine avant toute mise en ligne — ressource tierce non autorisée en l'état.
2. Admin tarifs/promos/annonces : persistance prévue dans `docs/v2/backend-draft.sql`, NON appliquée (interdit d'écrire en production ; une seule base sert preview et prod).
3. Nouveaux tarifs 30 j / 90 j / 1 an et quotas : non branchés dans le paiement ; les prix serveur actuels (`_shared/pack-rules.js`) restent la source.
4. Stripe test, webhooks, attribution des droits V2 : non modifiés.
5. Fichiers de référencement (robots, sitemap, llms, générateur) restaurés depuis V1 `e8ce242f`.

## Conditions avant publication
- Pages V2 reconstruites sans contenu tiers ; robots/sitemap/llms V2 générés.
- Migration admin appliquée sur une base de test isolée, puis revue.
- Parcours connexion d'un compte existant, crédits et droits vérifiés.
- Retour V1 : republier le commit `e8ce242f` (dernier état V1).

## Étape 1 — pages autonomes (fait, vérifié 24 nov.)
- `scripts/v2/materialize-static.py` reproduit en fichiers statiques ce que le serveur Python injectait : `/uw-site-config.js` (tarifs par défaut), garde d'en-tête, données des 45 articles, blur du blog. Originaux GitHub conservés dans `docs/v2/original-html/`.
- Vérifié en navigateur (1440×900) : landing, pricing, blog, article, workspace, signup chargent sans erreur ni requête échouée.
- Restent dépendants d'un service absent : `/api/ai-chat`, `/api/translate`, `/api/contact`, `/api/referral`, `/api/tools-fetch` (étape 2 : raccordement aux fonctions existantes, sans toucher la production).
