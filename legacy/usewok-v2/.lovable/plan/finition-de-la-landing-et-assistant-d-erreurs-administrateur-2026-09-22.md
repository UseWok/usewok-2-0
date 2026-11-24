# Finition de la landing et assistant d’erreurs administrateur

## Landing sous le héros
- Recomposer le bloc « 200+ sources » d’après les références : grande carte lavande très aérée à gauche, carte UseWok violette à droite, en conservant exclusivement les logos et contenus UseWok actuels.
- Garder le graphique « More Recommendations » à gauche et Gemini / ChatGPT / Perplexity à droite sur téléphone, avec un rapport proche de 66/34.
- Sur téléphone uniquement, convertir les trois trophées existants en rail horizontal tactile avec aperçu du suivant ; conserver le rendu desktop.
- Compacter verticalement les offres de 8–12 % sans modifier leur contenu, leur ordre ni leur comportement de paiement.
- Remplacer la FAQ par exactement les 5 questions imposées, avec réponses visibles et balisage FAQ identiques.
- Mettre sous UseWok la phrase « Done-for-You SaaS Visibility for Search & AI », conserver le grand USEWOK centré et retirer les en-têtes de marque dupliqués sur le blog.
- Conserver l’apparence du bouton perle et lisser uniquement ses transitions.

## Assistant d’erreurs dans /admin
- Ajouter un onglet « Error assistant » réservé aux administrateurs.
- Permettre de décrire une erreur dans un champ validé, puis afficher une réponse concise et structurée : diagnostic probable, vérifications, étapes de résolution et précautions.
- Appeler Lovable AI côté serveur avec `openai/gpt-6-astra`; aucune clé ni instruction interne ne sera exposée au navigateur.
- Vérifier à nouveau le rôle administrateur dans la fonction serveur, en plus de la protection de la page.
- Afficher clairement les erreurs de configuration, crédits, accès et réseau sans relance automatique dangereuse.

## Limites et vérification
- Ne pas modifier `index.html`, le héros, le questionnaire ou l’espace de travail.
- Ne pas reprendre les textes, polices, couleurs ou images génériques du composant d’exemple ; seules sa structure utile et les références visuelles guident la composition.
- Vérifier la compilation, les états de l’assistant et les largeurs téléphone, tablette et ordinateur sans débordement horizontal.
