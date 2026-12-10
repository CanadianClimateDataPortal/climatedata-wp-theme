# CLIM-1499

Plusieurs cartes pour les frontières ont été ajoutées au Geoserver.

Layer pour l’hydrographie : `CDC:lakes-10m-naturalearth-canada-usa-extended`

- preview : <https://dataclimatedata.crim.ca/geoserver/CDC/wms?service=WMS&version=1.1.0&request=GetMap&layers=CDC%3Alakes-10m-naturalearth-canada-usa-extended&bbox=-165.96558168829336%2C26.56412133868818%2C-54.38915362209389%2C81.95520786930868&width=768&height=381&srs=EPSG%3A4326&styles=&format=application/openlayers>


LayerGroup pour les frontières, qui inclut 2 layers pour des précisions différentes selon le niveau de zoom : `CDC:canada-boundaries`

- preview : <https://dataclimatedata.crim.ca/geoserver/CDC/wms?service=WMS&version=1.1.0&request=GetMap&layers=CDC%3Acanada-boundaries&bbox=3689321.4628571793%2C659306.4942857474%2C9015750.722857185%2C5242009.105714321&width=768&height=660&srs=EPSG%3A3347&format=application/openlayers>


Noter que ce sont de premiers essais et qu’il faudra potentiellement faire quelques ajustements sur le Geoserver pour peaufiner le rendu visuel. Ça sera plus facile à déterminer quand on aura un premier essai sur le portal.

Une approche pourrait être d’ajouter l’affichage de ces 2 cartes sur le portal dans l’environnement de développement, et ensuite de se coordonner pour peaufiner le visuel, quitte à faire une séance collaborative pour ça. À voir.

À première vue, c’est peut-être simplement des nouveaux `WMSTileLayer` à ajouter dans map-container.tsx, et s’assurant qu’ils sont affichés au bon niveau (par-dessus la grille). Ces layers ont seulement besoin d'être affichées sur la carte (et le screenshot), pour les dataset Statistically Downscaled Global Climate Projections et Seasonal to Decadal Forecasts.

- On pourrait le tester, mais je ne suis pas sûr si l’affichage de ces cartes reste pertinent pour les régions census, health regions et watersheds, car certaines d’entre elles laissent déjà voir le layout des provinces par exemple.


Il faudrait notamment valider la charge en terme de performance pour vérifier que ça reste respectable.

- Valider que la charge est respectable aussi quand la comparaison de scénarios est activée.

- Valider la charge aussi avec les régions interactives, si jamais on garde l’affichage de ces cartes pour ces types de régions.


Il faudra potentiellement également ajuster les couleurs des frontières et des lacs, et leur niveau de transparence, en validant sur différentes variables pour évaluer différentes palettes de couleur.


Pour plus de détails sur les cartes du Geoserver, voir la tâche [CLIM-1498](https://ccdpwiki.atlassian.net/browse/CLIM-1498) ainsi que la [PR](https://gitlab.com/crim.ca/clients/ccdp/geoserver/-/merge_requests/6) associée.
