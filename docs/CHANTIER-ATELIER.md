# Chantier — L'atelier des personnages dans le jeu (décidé le 06/12, pas commencé)

But : personnaliser le héros comme on veut, avec un aperçu en direct, dans l'esprit pixel art western de Farmwest, puis refaire petit à petit les personnages de base avec cet outil. Passe avant les niveaux 8 et 9 et prépare le lot 0.8.1 « Tenues pour tous ».

## Décisions (06/12)
- **Base : mannequin + pièces** (moteur de `atelier.html` / `src/render/tenue.js`). Un mannequin animé par silhouette (homme, femme), recoloré par zones en gardant les ombres. Coiffures, chapeaux, gilets et outils sont des **pièces** accrochées à la tête ou à la main, image par image. **Les calques v3 sont abandonnés** (`calques.js`, `assets/calques/` : à retirer à la fin du chantier).
- **3 gestes** : coup du haut vers le bas (hache, pioche, marteau), coup de côté (épée), lancer (canne à pêche). L'outil est une petite image qui suit la main et pivote avec le bras.
- **Dans l'écran du personnage** (création et miroir), à la place de la personnalisation actuelle, avec l'aperçu qui marche et fait les gestes.
- **Gemini** : au plus 4 dessins par demande pour un personnage ; jusqu'à 12 pour des objets (pièces, outils).

## Lots
1. ✅ (06/12) **Moteur** : `tenue.js` gère plusieurs mannequins, plusieurs pièces (tête, corps, main) et les rangées de gestes ; une seule planche composée par tenue (cache), rien de recalculé à chaque frame.
2. ✅ (06/12, sans les gestes : lot 4) **Écran du personnage** : silhouette, couleurs des 7 zones, coiffure, chapeau, outil à l'essai, aperçu en direct (marche, puis gestes) ; le look voyage déjà en multi et dans la sauvegarde.
3. **Outils de préparation** : `tools/persos/zones.py` repère zones, tête et main sur les nouvelles planches, découpe une demande Gemini de 4 cases et la range au bon endroit de la planche.
4. **Gestes** : branchement de la hache, de la pioche, du marteau, de l'épée et de la canne sur le héros en tenue.
5. **Personnages de base** refaits avec l'outil, un par un ; retrait des calques v3.

> **07/12 (décision de l'utilisateur)** : l'atelier reste en l'état (les 6 personnages tout prêts). Les demandes à Gemini
> ci-dessous (mannequin, gestes de hache, marteau, épée, canne) ne sont plus à faire ; l'atelier sera repris plus tard.

## Demandes à Gemini (mises de côté le 07/12)
- Mannequin homme : la marche existe déjà (`mq_hv_n`).
- Mannequin femme : marche face, dos, profil (5 cases par rangée), soit 4 demandes.
- Chaque geste et chaque silhouette : 3 directions × 4 images, soit 3 demandes, et 9 demandes pour les 3 gestes.
- Pièces (coiffures, chapeaux, gilets) et outils : en planches d'objets, jusqu'à 12 par demande.
- ❓ Ordre des demandes ; 💡 commencer par le geste « haut-bas » du mannequin homme, qui sert à 3 outils.

## Tournant du 06/12 (après-midi, décision de l'utilisateur) : partir des planches du héros
Le mannequin rendait mal. On part des planches du héros et de l'héroïne (marche, hache, pioche), qui ont le bon rendu, et on les
personnalise en entier par le code, en attendant que Gemini redessine les pièces.
- ✅ Carte des parties de chaque planche (`tools/persos/zones-heros.py` → `assets/sheets/<planche>.zones.webp`).
- ✅ Moteur `src/render/perso.js` (`L.perso`) : couleur de chaque partie (ombres gardées), coiffures (d'origine, longue, queue de cheval,
  chignon, rasée), chapeaux (cowboy, paille, bonnet, bandana), barbe courte ou longue, moustache, taches de rousseur, foulard,
  ceinture, salopette ou pantalon. Marche, hache et pioche. Test `tests/atelier-perso.test.js`.
- ✅ Écran du personnage → 👕 Atelier : onglets Corps, Cheveux, Visage, Vêtements, Chapeau, 🎲, aperçu en direct.
- À faire : épée, canne et marteau (pas de planche du héros pour ces gestes) ; Gemini redessine les pièces (même place, mêmes repères) ;
  les modèles 2 (vagabond, mécano…) ont besoin de leur carte des parties.
- Le mannequin (`tenue.js`) reste pour le mode god, sans suite pour l'instant.

## 06/12 (soir) : personnages tout prêts, puis l'outil en couches (demande de l'utilisateur)
L'utilisateur veut pouvoir tout personnaliser et recréer le vagabond ou la mécano. Premier temps (fait) : comme l'atelier du mode god,
des **personnages tout prêts** (les 6 héros dessinés, tels quels par défaut) et l'outil de personnalisation par-dessus.
- ✅ Cartes des parties du vagabond, du ranchero, de la mécano et de l'aventurière (`tools/persos/couleurs-modele.py` : groupes de
  couleurs et mosaïque pour les nommer ; `tools/persos/modeles.json` : groupe + bande de hauteur → partie ; `zones-modeles.py`).
- ✅ Chaque modèle propose ses parties (poncho, gilet, veste, manches, chapeau…), les pièces du code restent (chapeau seulement
  pour les modèles qui n'en ont pas).
- Limites connues : ce qui est dessiné dans la planche ne s'enlève pas (une coiffure volumineuse sous un chapeau ajouté, un poncho
  qu'on voudrait retirer). D'où le second temps :
- **Outil en couches** : corps de base chauve en vêtements simples, redessiné par Gemini sur nos poses exactes ; chaque pièce
  (coiffure, chapeau, poncho, gilet, combinaison…) dessinée par Gemini sur ce corps, découpée par sa couleur sur la grille d'origine
  et posée par le jeu. Éléments de tête : 1 demande par élément (3 vues, posées sur la tête à chaque image) ; corps de base : environ
  9 demandes par silhouette ; vêtement qui change la silhouette : environ 9 demandes chacun.
- Essai (1 demande) : `docs/PROMPT_GEMINI_COUCHES.md` (marche de face, corps chauve).
- 06/12 soir : contrôle de 8 réglages extrêmes par personnage et corrections (chapeaux, barbe, manches d'outil, coiffures) ; carte automatique pour un nouveau personnage (tools/persos/zones-modeles.py, regles_auto).
