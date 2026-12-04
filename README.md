# Farmwest

Une ferme au Far West (anciennement Farm'tastic) : jeu de ferme pixel art multijoueur (style Stardew Valley, cultures façon Hay Day), en JavaScript natif (modules ES), sans build.

Jeu en ligne : https://zedtk.com/farmwest/

## Lancer
- `npm run serve` puis http://localhost:8080 (les modules ES exigent un serveur, pas `file://`).
- Sans serveur de jeu (local, GitHub Pages) : solo, sauvegarde sur l'appareil.

## Arborescence
```
src/
  config.js    réglages (temps, autosave, réseau)
  data/        contenu : objets, recettes, habitants, textes…
  core/        état sauvegardé (state), contexte de jeu (game), bus d'événements
  world/       cartes, collisions, génération
  systems/     logique pure, SANS DOM
  net/         serveur de jeu, sauvegardes, multijoueur
  render/      sprites, décors, caméra
  ui/          HUD, menus, panneaux, commandes
  audio/       musiques et sons
  main.js      assemble tout + boucle de jeu
server/        serveur de jeu (Node.js, WebSocket, PostgreSQL)
tests/         tests (node:test)
tools/         découpe des images, audits, simulations
assets/        images du jeu
docs/          carnet, feuille de route, manuel, images d'origine
deploy/        installation du VPS
```

## Tests et mise en ligne
- Tout : `npm test` ; un système : `node --test tests/farming.test.js`.
- Un `git push` sur `main` lance les tests sur GitHub puis met le jeu en ligne s'ils passent.
- `index.html` et `sw.js` sont générés depuis `play.html` (`node tools/build-index.mjs`).

## Étendre
- Objet, recette, animal, habitant : ajouter une entrée dans `src/data/`.
- Nouveau système : fichier dans `src/systems/` (fonctions `(g, ...)`, événements via `g.bus`), appel dans `main.js`, test dans `tests/`.

Règles du projet : `CLAUDE.md`. Feuille de route : `docs/ROADMAP.md`. Hébergement : `deploy/README.md`.
