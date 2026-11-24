# Workspace premium + Authority personnalisable

## 1. Corrections immédiates
- Textes : « High-Quality Campaign Visual » (sans « 1 »), prix toujours écrits « $49 ».
- Supprimer la mention « Simulation » : achats réels en mode test Stripe (carte 4242), aucun faux statut.
- Authority visible seulement 48 h avant la fin du pack Growth (calculé côté serveur).
- Aucune progression automatique (déjà coupée, vérifiée à nouveau).

## 2. Annuaires
- Les 30 annuaires de l'image (Crunchbase, AlternativeTo, Business Tool Vault, Rant.li, SourceForge, PromoteProject, Mataroa, SaaSHive, WellFound, AIToolboard, Link Centre, SaaS Scout Hub, WebCatalog, Indie Hacker, Toolscase, Slashdot, Tracxn, Active Search Results, The AI Tool Xplorer, DigitalCreatorAI, PeerPush, The AI Search Directory, Daily Zaps, AppRater, NXGN Tools, AI Tools Directory, SaaSHub, Versily, F6S, Startup Stash) deviennent la liste unique de chaque client, sans pastilles d'état.
- L'API permet de renommer les titres des posts et articles.

## 3. Workspace plus moderne
- Refonte visuelle nette et aboutie (cartes, typographie, espacements), fonctions conservées.
- Modal « spécificités client » Growth très attractif ; quand une vidéo YouTube est achetée en extra, un champ dédié mis en avant pour décrire la vidéo voulue.
- Modals de célébration au premier article, premier post et première vidéo YouTube réellement publiés, avec leur vrai lien (une seule fois chacun).

## 4. Nouvelle section Authority (personnalisation)
- Apparaît 48 h avant la fin, avec badge « New », orientée AEO.
- Le client ne voit pas d'abord que c'est payant : il personnalise (sujet de la vidéo, angle du guide), voit un score AEO projeté et quelques courbes.
- Au clic « Valider » : écran de paiement abonnement $49/mois (Stripe, confirmation explicite).
- Après achat : page pleine, épurée, de remerciement, puis retour à la workspace.
- L'ancienne page Authority est remplacée par ce parcours ; gestion d'abonnement reste dans Réglages.

## Technique
- Nouvelle table de brouillon de personnalisation Authority (propriétaire uniquement), rattachée au cycle acheté.
- `resolve_authority_offer` : fenêtre 48 h avant `ends_at`.
- Remplacement du catalogue d'annuaires + resync des commandes.
- Tests : fenêtre 48 h, textes $49, liste de 30 annuaires.
