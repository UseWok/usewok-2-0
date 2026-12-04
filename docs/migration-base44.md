# UseWok — transfert vers Base44

## État réel
Ce dossier contient le code, les ressources locales et le schéma défini par les migrations, PAS les données vivantes. Aucune page, donnée de production, configuration de paiement ni publication n'a été modifiée.

**Correction des réponses précédentes :** une migration gratuite, instantanée et intégrale n'est pas garantie. GitHub ne transporte pas les articles créés dans l'administration ni les comptes. `supabase db push` ne lit pas directement les migrations Drizzle de ce projet et ne transfère jamais les données existantes. Une simple connexion de clés ne convertit pas les fonctions serveur TanStack en fonctions Base44.

## Contenu de l'archive
- Code actuel React/TanStack, administration, pages sauvegardées, workspace, onboarding et scripts navigateur.
- Styles et médias réellement présents dans le projet.
- Migrations Drizzle et fonctions SQL : référence du schéma, pas copie de la base actuelle.
- Prompts et source historique disponibles dans `legacy/` : référence seulement.
- Inventaire des tables définies dans les migrations, noms de réglages détectés et empreintes SHA-256.

Exclus : métadonnées Git/Lovable, dépendances, caches, sorties de compilation, fichiers d'environnement et clés privées. Les configurations publiques conservées dans le code sont celles de l'application d'origine : les reconfigurer avant exécution ailleurs. Ne pas utiliser les accès de l'application d'origine comme ceux du nouvel environnement.

## 1. Récupérer toutes les données : action indispensable du propriétaire
Dans Lovable : **More → Database → Manage → Settings → Export data**.
Dans **Export project data**, cliquer **Export data**, puis dans **Database**, **Export → Start export**. Télécharger depuis le lien reçu par email ou depuis **More → Storage**.

L'export officiel comprend structure, données et comptes avec empreintes de mots de passe. Limites : un export par 24 heures, jusqu'à 500 GiB ; le backend doit être actif. Je ne peux pas déclencher ce téléchargement avec les outils de cette conversation.

Conserver cet export PRIVÉ, hors GitHub. Articles publiés/brouillons, profils, prompts modifiés, configuration admin, scans/réponses/scores, crédits, achats, livraisons/calendrier, support et historiques sont des données vivantes, pas des fichiers du dépôt.

## 2. Récupérer les médias : action indispensable
Dans **More → Storage**, télécharger les fichiers des buckets utilisés, notamment `site-media` pour le blog et les vidéos. L'export de base et les sauvegardes quotidiennes n'incluent PAS ces fichiers. Les médias déjà dans `public/` sont dans l'archive ; ils ne remplacent pas le stockage.

Le suivi du projet signale des couvertures Advertise déjà manquantes : l'archive ne recrée pas les fichiers absents. Vérifier les médias, préserver les identifiants et rétablir les URLs `/media/<uuid>` avant bascule.

## 3. Utiliser l'import dédié Base44
Base44 annonce l'import des tables utilisateur du schéma public, données, colonnes, clés primaires/étrangères, drapeau RLS et code frontend GitHub. Cela ne garantit PAS la conversion des fonctions SQL, politiques RLS, fonctions serveur, comptes d'authentification ou stockage.

1. Créer un backend indépendant sous votre compte pour l'import dédié demandant URL et clé privilégiée ; les accès privilégiés Lovable Cloud ne sont pas disponibles au propriétaire.
2. Restaurer l'export officiel dans ce backend selon le format effectivement reçu. Ne pas rejouer les migrations sur une restauration complète. La procédure et la compatibilité doivent être vérifiées sur l'export ; ce transfert n'est pas exécuté ici.
3. Dans Base44 : **+ → Migrate from another platform → Lovable**. Connecter GitHub, fournir les accès du backend indépendant dans le formulaire sécurisé, choisir les tables puis **Import & Continue**.
4. Base44 importe initialement 100 éléments par entité pour aperçu : effectuer ensuite l'import complet et comparer les nombres de lignes. Le seuil maximal dépend du plan ; une grosse table peut empêcher l'import standard.
5. Importer séparément les médias et adapter les fonctions serveur. Une absence d'erreur d'import ne prouve pas que l'application fonctionne intégralement.

Ne jamais coller une clé privilégiée dans un prompt ou dépôt. Le plan gratuit du backend dépend de ses limites. Les crédits Base44 et fournisseurs IA, emails, Browserbase et paiements ne deviennent pas gratuits. La synchronisation GitHub bidirectionnelle Base44 nécessite Builder ou supérieur selon sa documentation.

## 4. Reconnexions et adaptations obligatoires
- **Comptes** : Google, codes email, récupération, URLs de retour et emails. L'export conserve les empreintes de mots de passe, mais le transfert vers l'authentification Base44 n'est pas confirmé. Prévoir une reconnexion/réinitialisation si nécessaire ; ne pas réutiliser les sessions actives.
- **Confidentialité** : préserver/remapper les identifiants et relations, rôles admin et accès par workspace. Le drapeau RLS seul n'est pas une politique de sécurité.
- **Articles** : conserver titres, HTML, slugs, éditions Blog/Advertise, dates, statuts, images et liens, sans régénération IA.
- **Agents** : replanifier jobs agents et emails de support, protéger les jobs et préserver déduplication, quotas, validation humaine et débit atomique des crédits. Désactiver les jobs cibles jusqu'à validation pour éviter les doubles publications et facturations.
- **Stripe** : conserver références clients/commandes, reconfigurer notifications de paiement et retours ; activer le pack seulement après confirmation. Vérifications en mode test exclusivement ; ne pas relancer les paiements existants.
- **Services** : renseigner les nouvelles clés dans les secrets de destination pour CheaperInference, Browserbase, canaux sociaux, emails et fournisseurs utilisés. Les valeurs ne sont pas exportées. Les contextes Browserbase restent chez le fournisseur si compte/projet conservé, pas dans GitHub.
- **Pages sauvegardées** : préserver URLs d'API, CSP, contrôles d'accès, cookies et service worker ; adapter leurs adresses de connexion sans contourner la sécurité.
- **Domaine** : conserver l'ancien site actif tant que le nouveau n'est pas validé. Ne pas supprimer Lovable Cloud.

## 5. Validation avant bascule
Comparer les nombres de lignes de chaque table ; vérifier articles/brouillons et médias, connexion de deux comptes sans fuite entre workspaces, onboarding/résultats, crédits/quotas, commandes/expiration, calendrier/liens, prompts enregistrés et tâches suivantes, validation humaine, support, jobs sans doublons et achat Stripe test affecté au bon compte.

Aucune application Base44 n'a été importée ou vérifiée dans cette préparation : la migration des données, médias et services reste bloquée par leur récupération et les accès de destination.

## Demande prête à transmettre à Base44
> Migrer UseWok depuis ce code et l'export privé fourni séparément. Conserver exactement pages et prompts disponibles sans régénérer design ou articles. Importer toutes les lignes, pas seulement les 100 lignes d'aperçu ; préserver relations, identifiants, crédits, commandes et dates. Réimplémenter accès privés par compte, fonctions serveur TanStack, authentification, médias, jobs, emails et webhooks Stripe. Ne lancer aucune publication, dépense IA ou paiement réel pendant la migration. Signaler tout élément non repris, vérifier l'isolement avec deux comptes et comparer les données avant publication. Fournir les secrets séparément dans les paramètres sécurisés, jamais dans le code.

## Sources vérifiées le 4 décembre 2026
- https://docs.base44.com/Getting-Started/migrating-an-existing-app
- https://docs.base44.com/developers/app-code/local-development/github
- Documentation Lovable Cloud : export officiel, comptes inclus, stockage exclu.