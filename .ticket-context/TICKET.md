# CLIM-1456

From: <https://ccdpwiki.atlassian.net/jira/browse/CLIM-1456>

## Original Description

Lors des recommandations données par les partenaires, il a été mentionné qu’il n’est pas nécessairement évident pour un utilisateur qu’il y a la possibilité de cacher ou afficher les courbes de scénario sur un graphique. Certains utilisateurs semblent trouver le graphique chargé en terme de courbes affichées, et ne savaient pas qu’il était possible d’en cacher.

À titre de référence, ils ont partagé ce mockup :

Noter que le but n’est pas de redesigner le graphique comme sur cette image. Le “Shown” et “Click to include” semblent surtout affichés ici à titre indicatif, mais je ne pense pas qu’ils soient pertinents à ajouter sur le site.

On pourrait probablement juste voir s’il était possible d’ajouter un checkbox à coté de chaque label en bas du graphique pour donner un indice visuel qu’il y a une option pour les cacher/afficher.

Il faudrait voir s’il est possible de personnaliser/overrider l’affichage des graphiques faits avec Highcharts.

TODO @Renoir Boulanger : faire l’analyse de la faisabilité de l’ajout des checkbox. On se concentre seulement sur l’ajout de checkbox pour l’instant. Je ne sais pas si c’est compliqué avec Highcharts. On peut explorer, et faire valider l’analyse par les partenaires avant de se lancer dans l’implémentation officielle.

## Comments

### Renoir on 2026-10-09

Le problème que je vois est de changer comment organiser les lignes. Elles sont listées et formattées deja avec l’icone de ligne, l'étiquette, et les entrées qui sont affichées ou pas sont moins visibles, et il est possible de changer le tableau en cliquant sur les items et l’on voit le tableau affecté.

La façon de répondre au besoin de rendre plus évident devrait se limiter a demander que ce soit de quoi de visuellement cliquable (une checkbox, cochée ou non) qui soit ajoutée et que les elements pas affichées ne soient pas … moins visibles, mais simplement une checkbox pas cochée.

Si cette méthode est acceptable, l’estimation d’effort est … la plus simple et petite que d’ajouter les autres choses demandées (comme re-dessiner deux colones, changer de colone lorsque sélectionné ou pas, etc.)

### Renoir on 2026-07-17

The risk I see is to add HTML palpable form input element INSIDE an SVG image where we click and activate/deactivate. 

