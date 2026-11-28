# Finaliser Pricing, citation et fin de landing

## Résultat attendu
- Le Pricing reprend exactement la palette rosée chaude de l’image fournie et reste la seule section avec ce fond.
- Les trois cartes gardent leur largeur et leurs proportions sur tablette et téléphone grâce à un défilement horizontal naturel.
- Les trois boutons conservent l’animation Pearl actuelle, Growth reste orange, et les icônes sont réduites de 5 % tout en gardant leur déclenchement unique.
- La citation conserve strictement son texte et sa typographie, avec un focus optique naturel ajouté autour du balayage coloré existant.
- La FAQ se soulève au scroll pour révéler le CTA final puis le footer, et les routes inconnues affichent une vraie page 404 UseWok.

## Modifications
- Recaler uniquement les couleurs, fonds, fondus inférieurs et comportement responsive du Pricing d’après la référence, sans modifier les offres ni les liens de paiement.
- Ajouter des points d’arrêt latéraux et un défilement horizontal fluide pour les cartes sous la largeur ordinateur, sans les amincir.
- Remplacer l’animation actuelle de la citation par une animation unique de mise au point, respectueuse de la réduction des mouvements.
- Regrouper FAQ, CTA et footer dans une scène de révélation pilotée directement par le scroll, réversible et sans blocage du défilement.
- Adapter le CTA et le footer aux contenus exacts fournis, en réutilisant le bouton Get started existant.
- Refaire le fallback 404 avec le logo UseWok, le [404] brillant, les textes et les deux liens demandés.

## Détails techniques
- Utiliser `motion/react` pour les nouveaux mouvements et conserver les composants existants autant que possible.
- Conserver les dimensions fixes des cartes Pricing, avec `overflow-x: auto` et alignement par carte sur petits écrans.
- Prévoir des états statiques complets avec `prefers-reduced-motion`.
- Ne pas modifier `index.html`, les styles globaux, le Hero, Sources ou la navigation.

## Vérification
- Comparer le Pricing à l’image sur ordinateur, puis tester le défilement des cartes sur tablette et téléphone.
- Vérifier la citation une fois, la révélation dans les deux sens, le CTA cliquable, le footer et une route 404 réelle.
- Contrôler le rendu sans mouvement, les débordements, la console et la compilation.
