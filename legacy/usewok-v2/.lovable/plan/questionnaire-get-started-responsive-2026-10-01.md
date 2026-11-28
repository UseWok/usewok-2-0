# Questionnaire Get started responsive

## Résultat

- Conserver tous les liens « Get started » vers le questionnaire actuel, sans changer sa logique, ses réponses sauvegardées ni le lancement du scan.
- Recomposer le questionnaire selon les quatre références : colonne de questions minimaliste à gauche et aperçu du workspace à droite.
- Ajouter à la première étape le nom de la marque en plus de l’URL, avec récupération du vrai logo et aperçu immédiat.

## Interface

- Sur ordinateur et iPad horizontal : colonne gauche d’environ 34 % de la largeur, reste de l’écran occupé par un aperçu fidèle du workspace, spacieux et légèrement estompé comme la référence.
- L’aperçu garde ses dimensions naturelles : quand la fenêtre rétrécit, il glisse et se fait couper sur la droite au lieu d’être compressé.
- Sur téléphone, iPad vertical et fenêtres étroites : masquer entièrement l’aperçu et centrer uniquement les questions avec beaucoup d’espace latéral.
- Réutiliser les cartes de réponses et boutons Back/Continue actuels, en les rendant plus carrés et adaptés à la nouvelle colonne sans changer leur fonction.

## Animation de marque

- Récupérer le favicon/logo réel depuis l’URL avec les mécanismes existants et l’afficher dans l’interface de droite.
- Pendant la saisie du nom, agrandir très fluidement le sélecteur de marque et écrire le nom en temps réel comme sur l’image 3.
- À la sortie du champ, revenir à la taille compacte en conservant logo et nom.
- Faire évoluer l’aperçu à chaque étape : marque active à la première étape, puis section « Objective » active et contenu correspondant à l’étape suivante.

## Technique et vérification

- Ajouter un composant d’aperçu dédié, purement visuel et sans fausses métriques lisibles.
- Garder `index.html`, la landing, le workspace réel et toutes les autres pages inchangés.
- Vérifier le rendu et les animations sur téléphone, iPad vertical, iPad horizontal et ordinateur, y compris une fenêtre desktop fortement réduite.
- Vérifier absence de défilement involontaire, chevauchement, erreur console et erreur de compilation.

et plus de scan, ni rien, on contruit un nouveau system donc meme si après ça mène à rien temps, pis par contre je veux exactement ce que j'ai dis 