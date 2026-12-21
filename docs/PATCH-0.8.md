# Patch 0.8 — La quête du train (plan du 21/12, demande de l'utilisateur)

**Versions (décision du 22/12)** : la **v1.0** = le jeu des niveaux 1 à 10 qui marche parfaitement, toutes les histoires finies, sans bug ;
la quête du train en est la grande quête de fin. La **zone des Indiens et les niveaux 11 à 20 = v1.1**, dont on ne parlera qu'une fois
la v1.0 finalisée.

Idée de l'utilisateur : au **niveau 10**, Red Rhum arrive et finit par saboter le train. **Réparer le train** est la grande quête de fin
de la première partie : longue, chère, avec deux boss. Une fois le train réparé, il mène à une **nouvelle zone, la zone des Indiens**,
accessible à partir du niveau 10, qui ouvre le jeu du **niveau 10 au niveau 20**. La montée de 10 à 20 se fait à peu près au même
rythme que de 1 à 10, **un poil plus longue**. Les niveaux 11 (vitesse) et 12 (zoo) sont gardés.

## Lot 0.8.1 — Red Rhum au niveau 10
- [x] Red Rhum arrive quand on atteint le niveau 10 (plus au début de l'année 2) ; mépris 7 jours, rumeurs, sabotage au 21e jour (21/12).
- [ ] **Année 2 (décision du 22/12) : le pistage**, indépendant des niveaux et des liens. Traces au sol chaque matin (cerf, ours, coyote, puma, bison… 💡), à suivre sur plusieurs écrans ; au bout, une trouvaille laissée par l'animal (bois de cerf tombés, plumes, mue de serpent, laine de bison, griffes, nid 💡) ; parfois l'animal est encore là : approche discrète (petit jeu) → trouvaille rare. Vente, fabrication (Tisseur, Joaillier), **carnet du pisteur**. Jamais d'animal tué.
- [x] Pistage codé (22/12) : 3 pistes par jour (7 animaux, 14 trouvailles 💡), bête présente 35 % 💡, fuit si on court à moins de 3 cases. ⏳ Carnet du pisteur à l'écran, recettes avec les trouvailles, dessins (émojis en attendant). **Le vieux trappeur** (l'utilisateur, 22/12) nous l'apprend : il arrive de la montagne, il était perdu, et veut s'installer ici. **Ackbar** (22/12) : barbu, cheveux marron, très longue barbe, chapeau, chemise canadienne ; s'installe sur la plage à côté du pêcheur ; on l'aide à bâtir sa cabane.
- [x] Ackbar : arrive au début de l'année 2, cabane en 3 étapes au marteau (80 bois + 40 pierres chacune 💡), puis il apprend le pistage (22/12, dessin par le code en attendant Gemini).
- [x] Fossiles codés (22/12) : 2 sites par jour, mini-jeu « fouille » (brosser doucement), petits fossiles à vendre, pièces du T-rex (plus dans les petits tas).
- [ ] **Les fossiles (22/12)** : activité de tous les jours (💡 sites marqués, fouille au pinceau sans casser l'os), squelettes à reconstituer au musée. Le squelette de T-rex de la vitrine passe aux fossiles.
- [x] Bouteilles (22/12) : dans les petits tas comme les autres objets du musée (décision de 0 h 40), 10 lettres 🆕, mur du musée pour les relire. Les 5 autres vitrines (tableaux, sculptures, plantes, Égypte, métaux) restent dans les petits tas (❓ à garder ?).
- [ ] **Nouvelle collection du musée (22/12) : les bouteilles à la mer.** Au port et à la plage, la mer rapporte des bouteilles : lettres et objets anciens d'un navire disparu (💡), à exposer (remplace les objets volés des petits tas). ❓ Histoire du navire.

## Lot 0.8.2 — Nouveaux lingots
- [x] Lingots de **cobalt**, de **nickel** et d'**argent**, fondus chez Igor comme le fer (5 minerais chacun 💡).

## Lot 0.8.3 — La quête du train
- [x] Après le sabotage, c'est **Igor** qui donne la quête (22/12) ; dépôts petit à petit (argent compris), train réparé → la diligence repart de la gare.
- [ ] Coût 💡 : beaucoup d'argent, de bois et de pierres, des lingots rares (cobalt, nickel, argent), plus des **pièces** :
  certaines **dans la montagne**, d'autres **dans la caverne**, chacune gardée par un boss, et d'autres **dans les dédales** (22/12).
- [ ] Train réparé : la diligence repart de la gare et le train mène à la zone des Indiens.

## Lot 0.8.4 — Boss de la montagne (validé le 22/12)
- [x] (22/12, dessiné par le code) **Le Vieux Grizzly des cimes** : ours énorme, fourrure grise, cicatrices, près du sommet ; il garde l'épave d'un vieux wagon tombé dans un ravin : **la chaudière** et **le sifflet à vapeur**.
## Lot 0.8.5 — Boss de la caverne (validé le 22/12)
- [x] (22/12, dessiné par le code ; nouvelle dernière salle du chemin, « Le gouffre de cristal ») **Le Mille-pattes de cristal** : bête géante couverte de cristaux, au fond de la caverne (plus profond que la Reine araignée) : **le piston** et **les bielles**.
## Lot 0.8.5 bis — Pièces dans les dédales
- [x] Roue motrice (carrière) et manomètre (dédale profond) : 2 % par caillou cassé, une fois la quête lancée 💡.
- [ ] Coût 💡 de départ : 20 000 $, 1 000 bois, 1 000 pierres, lingots (10 fer, 10 cobalt, 10 nickel, 5 argent), réglé par la simulation.

## v1.1 — La zone des Indiens (plus tard)
- [ ] Description par l'utilisateur à la v1.1 : lieux, habitants, activités, quêtes. Le train réparé y mène (en v1.0 : « bientôt »).

## v1.1 — Niveaux 11 à 20
- [ ] Plafond de niveau à 20, courbe d'XP de 10 à 20 un peu plus longue que de 1 à 10 (≈ 100 jours pour 1 → 10) : réglée avec la simulation (`tools/simulate.mjs`, joueur moyen) une fois la zone et ses activités connues.
