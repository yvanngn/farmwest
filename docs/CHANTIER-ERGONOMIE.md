# Chantier 4 — Ergonomie et prise en main (préparé le 04/12/2026)

**Règles reprises des chantiers 1 et 2** : les outils tournent hors du jeu (aucun coût pour le joueur) ; ce qu'ils trouvent est
listé, et rien ne change dans le jeu sans l'accord de l'utilisateur, sauf les bugs francs (texte coupé, bouton inatteignable,
chemin bloqué), corrigés directement et listés dans le compte rendu.
Base commune : le banc d'essai du chantier 1 (`tools/lib/banc.mjs` : vrai serveur, vrai jeu dans Chrome) et le robot joueur
(`tools/lib/joueur-core.mjs`), qui sait déjà amener une partie à n'importe quel moment du jeu.

## Lot U1 — Tutoriel vérifié étape par étape ✅ outil prêt (04/12)
- [x] `tools/tuto.mjs [parties] [jours]` → `docs/TUTORIEL.md` (robot joueur, vrais systèmes, 3 profils × 5 parties × 21 jours, ≈ 1 min). Le robot accepte maintenant deux écoutes (`ecoute(g)`, `chaqueJour(g, jour)`), sans rien changer à ses parties.
- [x] **Outils** : chaque outil obtenu a son conseil (8 sur 8). **Semaine du Maire** : les 7 lettres se finissent (tranquille et moyen), jour 1 à 7, sauf « Rafistoler la grange » (jour 13 en médiane : le bois et les pierres manquent).
- [x] **Conseils** : 14 textes ne parlaient que du doigt (« appuie sur ✋ », « glisse le doigt ») ; ils disent maintenant aussi quoi faire au clavier (Espace, déjà branché) et à la souris (clic maintenu). Textes 🆕 à valider.
- [x] **Grange** : 100 bois / 60 pierres → **60 / 30** (accord du 04/12) : rafistolée au jour 7 au lieu du jour 13 (médiane), la pelle et le premier champ arrivent avec la semaine du Maire.
- Les quêtes à 0 % (Premiers pas, Le premier étal, La cuisine du chef, Ghostbuster) sont remplacées par la semaine du Maire ou pas encore jouées par le robot (prototypes, décision du 04/12).
- [ ] **Inventaire des « premières fois »** tiré du code (pas recopié à la main) : semaine du Maire (`week1.js`), conseils d'outil
  (`tooltuto.js`), quêtes, lettres, premières ouvertures de chaque interface (sac, étal, forge, cuisine, carte, menu, échanges…).
- [ ] **`tools/tuto.mjs`** : une partie neuve jouée dans le vrai jeu, pas à pas ; à chaque « première fois », une capture et un relevé :
  - le joueur est-il prévenu (conseil, lettre, quête) **avant** d'en avoir besoin ?
  - le conseil est-il juste (bon bouton, bon geste sur téléphone et au clavier) ?
  - peut-on rester bloqué (objectif impossible, objet manquant, zone fermée, plus d'argent ou d'énergie) ?
- [ ] Rapport `docs/TUTORIEL.md` : la frise des premières fois, ce qui manque, ce qui arrive trop tard, ce qui se répète.

## Lot U2 — Audit téléphone ✅ outil prêt (04/12)
- [x] `tools/ecrans.mjs [petit grand tablette ordi]` → `docs/ECRANS.md` ; captures dans `sorties/ecrans/` (hors dépôt). 4 tailles en paysage, 40 écrans chacune, ≈ 2 min par taille.
- [x] **Corrigé** (défauts francs) : le message du haut (« ⭐ Niveau 1 ! », conseils) passait sur les onglets du menu et bloquait le doigt → il laisse passer les touchers ; boutons de 28-30 px de haut (onglets du menu, du sac, boutons des fiches) → 36 px au doigt. Résultat : **0 défaut** sur les 4 tailles.
- [ ] Reste : l'écran de création du personnage et les panneaux qu'on n'ouvre qu'en jeu avancé (forge, cuisine, échanges, marchands) ne sont pas encore visités.
- [ ] **`tools/ecrans.mjs`** : chaque écran et panneau ouvert tour à tour (menu, sac, étal, marchands, forge, cuisine, carte,
  réglages, quêtes, journal, dialogues, échanges, mode god…) dans plusieurs tailles :
  petit téléphone (360 × 640), grand téléphone (412 × 915), tablette (768 × 1024), ordinateur, **en portrait et en paysage**.
- [ ] Détecteurs automatiques :
  - texte coupé ou qui déborde (largeur du texte > largeur de sa boîte) ;
  - bouton trop petit pour un doigt (< 40 px) ou hors de l'écran ;
  - éléments qui se chevauchent (un bouton sous un autre, sous la barre d'outils ou les commandes tactiles) ;
  - panneau plus grand que l'écran sans défilement ;
  - **clavier du téléphone** : un champ de saisie (nom, texte, prix) caché par le clavier une fois ouvert.
- [ ] Planche de captures par écran (`docs/ecrans/`) et liste des défauts, du plus gênant au moins gênant.

## Lot U3 — Captures de chaque zone à plusieurs heures ✅ outil prêt (04/12)
- [x] `tools/zones.mjs [zone…]` → `docs/ZONES.md` ; captures dans `sorties/zones/` (hors dépôt). 61 zones × 4 heures (8 h, 13 h, 19 h, 23 h), ≈ 4 min.
- [x] Chemins calculés avec la grille de collisions du joueur, depuis la porte d'entrée : **aucune sortie ni aucun habitant inatteignable**. Fermés exprès et reconnus comme tels : le gros arbre de la grande forêt, les planches et éboulis de la grange.
- [x] Nuit : luminosité à 23 h entre 64 et 82 / 255 partout : on voit où aller.
- [ ] Reste (à l'œil, sur les planches de captures) : chevauchements de décors ; saisons (l'outil ne change pas encore la saison).
- [ ] **`tools/zones.mjs`** : chaque zone (via la téléportation du mode god) capturée à 8 h, 13 h, 19 h et 23 h, et par saison
  si la saison change le décor.
- [ ] Détecteurs :
  - décor qui **bloque un chemin** : on calcule si chaque sortie, porte et personnage important reste atteignable à pied
    (recherche de chemin sur la grille de collisions) ;
  - décors ou personnages qui **se chevauchent** mal (personnage dans un mur, arbre sur une porte, objet hors de la carte) ;
  - nuit trop sombre pour voir où aller ; éclairages manquants.
- [ ] Mosaïque par zone (`docs/zones/`) pour un coup d'œil humain, en plus des détecteurs.

## Lot U4 — Accessibilité ✅ (04/12)
- [x] **⚙ Réglages → ♿ Confort** (`src/ui/confort.js`, mémorisé sur l'appareil) : taille du texte (normal, grand ×1,15, très grand ×1,3, panneaux et dialogues bornés à l'écran), **vibrations activées par défaut** (coup reçu, récolte, poisson pris, refus, niveau ; rien sur un appareil qui ne vibre pas), animations réduites (suit aussi le réglage du téléphone).
- [x] `tools/ecrans.mjs` mesure aussi les **contrastes** (WCAG 4,5 : 1, 3 : 1 pour le gros texte) : aucun défaut sur les fonds unis ; `--texte grand|tres` refait tout l'audit avec le texte agrandi : 2 défauts trouvés (panneaux calendrier et mairie qui sortaient de l'écran, dialogue sur le bouton Menu), corrigés → 0.
- [x] **Daltonisme** : captures simulées par Chrome (deutéranopie, protanopie, tritanopie) du jeu, du sac et des quêtes dans `sorties/daltonisme/`. Les 3 jauges (vie, XP, énergie) se confondent en couleur mais ont chacune leur icône : rien n'est dit seulement par la couleur sur ces écrans. ❓ À revoir à l'œil : champ mûr ou pas.
- [ ] **Taille du texte** : réglage (normal, grand, très grand) appliqué aux panneaux et dialogues ; vérifié par l'outil du lot U2
  (rien ne doit casser en très grand).
- [ ] **Contrastes** : mesure automatique (norme WCAG : 4,5 pour le texte courant) sur tous les écrans capturés.
- [ ] **Daltonisme** : captures simulées (deutéranopie, protanopie, tritanopie) ; on cherche les informations portées seulement par
  la couleur (cultures mûres, jauges, pastilles, cases du sac, alertes) et on propose un second signe (icône, forme, texte).
- [ ] **Vibrations** : courtes, aux moments utiles (coup reçu, récolte, prise de poisson, achat refusé), avec un réglage pour les
  couper ; rien quand le téléphone ne sait pas vibrer.
- [ ] Autres réglages courants à proposer : réduire les animations, son et musique séparés, gaucher (commandes inversées).

## Lot U5 — Manuel du joueur et liste de complétion ✅ (04/12)
- [x] `docs/MANUEL.md` remis à jour pour la v0.6.34 (commandes et confort, énergie 120 au niveau 5, plats qui rendent de la vie, buissons 3-5, carrière 6/jour, grange 60/30, bâtiments en argent, poules, tisseur, sac en toile, niveaux, objets au sol la nuit, tenues).
- [x] `docs/COMPLETION.md` : quêtes, outils, bâtiments, animaux, poissons et métiers **tirés des données** (`node tools/completion.mjs`) ; un test refuse une liste en retard.
- [x] **❓ Aide dans le jeu** (menu → ⚙ Paramètres → ❓ Aide) : le manuel, rubrique par rubrique (sans le mode god), généré depuis `docs/MANUEL.md` (`node tools/manuel-jeu.mjs`) ; un test refuse un manuel du jeu en retard.
- [ ] `docs/MANUEL.md` (dernière mise à jour : v0.4.58) et `docs/COMPLETION.md` (v0.3.5) **remis à jour pour la v0.6.x** :
  poulailler à 1 500 $, tisseur, tenues, énergie 120, carrière, sac en toile, etc.
- [ ] Une partie générée par un outil (listes d'objets, recettes, quêtes, niveaux, prix, tirées des fichiers de données) pour ne
  plus prendre de retard ; un test signale un manuel en retard sur les données.
- [ ] ❓ Manuel aussi **dans le jeu** (onglet « Aide ») ?

## Ordre proposé
U2 et U3 d'abord (les outils de capture servent aussi à U1 et U4) → U1 → U4 → U5. Un compte rendu à la fin de chaque lot.

## Réponses de l'utilisateur (04/12)
- **Paysage uniquement** sur téléphone, et le navigateur d'ordinateur (écran, clavier et souris). Pas de portrait : les tailles
  testées sont petit téléphone 640 × 360, grand téléphone 915 × 412, tablette 1024 × 768, ordinateur 1440 × 900.
- **Défauts francs corrigés directement** (texte coupé, bouton hors de l'écran, chemin bloqué), le reste soumis : ✅.
- **Manuel dans le jeu** (onglet « Aide ») : ✅ oui.
- **Vibrations activées par défaut** (pour voir), avec un réglage pour les couper.
