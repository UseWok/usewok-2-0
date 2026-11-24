# Ajouter le badge MacPip

## Ce que j'ai trouvé
- Le badge est déjà dans la page d'accueil, mais il a été collé **à l'intérieur** de l'image Startup Scrolls (au milieu de sa balise). Résultat : le code est cassé, le badge Startup Scrolls peut ne plus s'afficher et MacPip risque de ne pas reconnaître le lien.
- Votre page MacPip `https://macpip.com/apps/usewok` existe.
- Le badge ne contient ni nofollow ni masquage : c'est bon.

## Ce que je vais faire
1. Retirer le badge de l'intérieur de l'image Startup Scrolls, pour que cette dernière redevienne normale.
2. Le replacer juste après le badge Startup Scrolls, dans la même rangée de badges du pied de page, avec la version claire et la version sombre fournies par MacPip :

```html
<a href="https://macpip.com/apps/usewok?ref=badge">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://macpip.com/badge/usewok.svg?theme=dark">
    <img src="https://macpip.com/badge/usewok.svg" height="58" alt="Listed on MacPip">
  </picture>
</a>
```

Le lien reste visible et suit normalement, sans nofollow. Il est dans la page envoyée par le serveur, pas ajouté par un script.

## Fichier modifié
- `index.html` uniquement (environ 6 lignes). Ce fichier est normalement verrouillé par votre règle permanente : en validant ce plan, vous autorisez cette seule modification.

## Après publication
Allez sur https://macpip.com/badge, choisissez UseWok, puis cliquez sur « Check my site ».
