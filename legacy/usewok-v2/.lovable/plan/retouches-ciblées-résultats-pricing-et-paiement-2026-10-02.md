# Retouches ciblées résultats, pricing et paiement

## Écran des résultats
- Retirer la flèche permanente de `Get started`, puis la faire apparaître au survol sans agrandir le bouton ni déplacer le texte.
- Corriger `Log out` avec un style neutre noir/gris lisible sur fond blanc, sans couleur primaire ni rouge au survol, au clic ou au focus.
- Agrandir légèrement le logo de marque dans le titre et supprimer entièrement le contour gris de son cercle.
- Charger le favicon dans une résolution supérieure et appliquer un rendu adapté aux petits logos. Le navigateur peut améliorer le rendu instantanément, mais ne peut pas recréer gratuitement des détails absents d’une image source réellement floue.
- Remplacer la fin abrupte du tableau par plusieurs lignes factices progressivement floutées, non interactives et sans fausses données lisibles.
- Remplacer le texte du bandeau par `We publish across 200+ different sources.`

## Écran du pricing
- Recentrer verticalement `Current total` sur ordinateur selon la hauteur visible, sans le remonter artificiellement.
- Faire apparaître la flèche de `This works for me` uniquement au survol, sans zoom ni changement de dimensions du bouton.
- Conserver tous les prix, sélections, textes et comportements actuels hors de ces retouches.

## Paiement Stripe
- Ne plus réduire artificiellement le prix de Growth.
- Envoyer Growth et les extras à leur plein tarif, puis appliquer automatiquement une vraie remise Stripe de 10 $ ou 20 $ selon le bundle.
- La remise sera pré-appliquée côté serveur, visible dans le récapitulatif Stripe et non modifiable par l’acheteur.
- Conserver exactement les totaux affichés dans UseWok et les contrôles serveur existants.

## Vérification
- Vérifier les états normal, survol, clic et clavier des deux boutons.
- Vérifier l’absence de débordement et le centrage sur ordinateur, tablette horizontale et téléphone.
- Vérifier que le paiement reçoit les articles au plein tarif et une remise Stripe distincte correspondant au total UseWok.
