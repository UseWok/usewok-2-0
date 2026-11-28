# AI Visibility 9.5+/10 — plan (budget : 5 crédits max)

Objectif : corriger les 5 faiblesses notées 8/10, avec une infrastructure solide, sans fonctionnalités moyennes.

## 1. Réponses comme dans les vraies apps (recherche web)
- Ajouter un mode « avec recherche web » pour ChatGPT, Gemini et Claude, si Cheaper Inference le propose (test réel d'abord, 1 appel par moteur).
- Chaque vérification enregistre sa méthode (`api_web_v1` ou `api_no_web_v2`) ; on ne compare jamais deux méthodes entre elles.
- Les sources citées par les IA (URLs) sont gardées : on sait quels sites influencent la réponse.
- Si le fournisseur ne propose pas la recherche web : je le dis clairement, rien n'est simulé.

## 2. Juge qui trie vraiment
- Le juge ne donne plus une note globale : il répond oui/non à 7 critères précis, avec la phrase qui le prouve. Le serveur calcule la note.
- Comparaison par paires sur les questions proches : on garde la meilleure, pas les deux.
- Contrôle : un lot de questions volontairement mauvaises doit être rejeté ; si le juge les laisse passer, la liste n'est pas validée.

## 3. Voir de vraies données tout de suite
- Bouton admin « Run check now » (pour ton espace seulement, hors limite 7 jours), pour lancer la première vérification avec les nouvelles questions aujourd'hui.
- Je vérifie ensuite la page Opportunities remplie avec de vraies réponses, connecté à ton compte.

## 4. Opportunités vers Brand Studio
- Chaque opportunité solide propose 3 titres d'article, chacun justifié par la preuve (« absent de 4 réponses sur 6, Semrush cité à ta place »).
- Un clic ouvre Brand Studio avec le titre, le thème et les preuves déjà remplis. Le créneau d'article n'est utilisé qu'à la génération, comme aujourd'hui.
- « Watch the next check first » ne propose jamais de titre.

## 5. Nuances et langues
- Niveau « recommandé avec réserve » détecté (« good, but… », « however », « limited »), sans jamais l'inventer.
- Analyse des réponses en français, espagnol et allemand en plus de l'anglais.
- Tests ajoutés pour chaque règle.

## Ordre
1 → 3 (vraies données) → 2 → 5 → 4. Note honnête à la fin ; si moins de 9,5, je dis exactement ce qui manque.

## Technique
- `_shared/visibility-index.js` : classifier `brand_quality_rules_v2` (caveat, multilingue), cohorte versionnée.
- `ai-visibility` : moteurs web, stockage des citations, action admin `run_now`, juge par critères.
- `src/lib/visibility-opportunities.js` + `brand-studio` : titres justifiés, déterministes depuis les preuves, génération via le chemin existant.
