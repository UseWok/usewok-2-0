# Règles pour l'agent IA

Ce dossier est la référence design exacte de l'application. Une page = un fichier HTML dans pages/<zone>/. INDEX.md liste toutes les pages par zone et par route. TOKENS.md liste les vraies couleurs, variables, polices et animations.

Quand on te demande de refaire une page (ex. « Repasse Home ») :
1. Ouvre INDEX.md, trouve uniquement les fichiers de cette zone (état normal, fenêtres ouvertes, chargement/skeleton).
2. Lis ces fichiers et les CSS de shared/styles qu'ils chargent. N'ouvre pas les autres zones.
3. Reproduis exactement le HTML, les classes, les espacements, les couleurs, les polices, les états de chargement et les fenêtres de ces fichiers. N'invente aucun style, ne simplifie rien, n'enlève rien.
4. Garde la logique, les données et les appels existants de l'app : on change le rendu, pas le fonctionnement. Remplace les textes et chiffres de la capture par les vraies données.
5. Les animations définies en CSS (@keyframes, transitions, classes animate-*) sont dans les fichiers : reprends-les telles quelles. Les animations d'ouverture/fermeture pilotées par JavaScript ne sont pas dans une capture : signale-les et demande avant d'en créer.
6. Compare ton rendu avec le fichier de référence à 1440×900 avant de dire que c'est terminé, et liste les écarts restants.
