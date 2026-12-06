# Patch 0.8 — « Personnages et combats » (plan préparé le 06/12, pas commencé)

Un lot par séance, dans l'ordre. Les ❓ se tranchent **avant** le lot. Les valeurs proposées par Claude sont marquées 💡.
Base : `docs/ROADMAP.md` (section « Patch 0.8 »), moteur des tenues `src/render/tenue.js` (déjà en place, voir CLAUDE.md « Tenues »).

## 0.8.1 Tenues pour tous
- [ ] Mannequins Gemini de l'**héroïne** et du **héros** (même prompt que le vagabond : `docs/PROMPT_GEMINI_MANNEQUIN.md`), au plus 4 dessins par demande.
- [ ] Carte des zones et accroches (`tools/persos/zones.py`), comme `mq_hv_n`.
- [ ] Choix de la tenue (couleurs des 7 zones) à la création du personnage, puis modifiable 💡 au miroir de la maison.
- ❓ Combien de couleurs par zone (palette fixe ou nuancier libre) ? Faut-il garder les héros actuels (`hero_*`) comme « tenue d'origine » ?

## 0.8.2 Accessoires dessinés
- [ ] Chapeaux, casques, armure, épée en petites planches Gemini (à la place des dessins en code), accrochés par `tenue.js`.
- [ ] Gestes de pioche et de hache en tenue (avec les éclats de Gemini).
- [ ] Hache et pioche du Ranchero et de l'Aventurière (prompts déjà donnés).
- ❓ Les vêtements du tisseur deviennent-ils portables (bonnet, chapeau, foulard, gilet) ?

## 0.8.3 Refonte des combats (chantier 3)
- Constat : 2 défaites sur 3 à la caverne aujourd'hui.
- [ ] Force des monstres revue avec les simulations (`tools/simu-massive.mjs`), sans changer une valeur sans ton accord.
- [ ] Épée : coups, portée, recul ; 💡 une parade ou une roulade.
- [ ] Butin des monstres.
- ❓ Combat plus simple, ou plus riche (magie, équipement, techniques) ? Quelle part de défaites vise-t-on à la caverne (💡 1 sur 5) ?

## 0.8.4 Marchands
- Constat : rachat à 20 % aujourd'hui, presque inutile.
- ❓ 30 % ? 40 % ? Seulement certains objets ?
- [ ] Mettre à jour `tools/simulate.mjs` et le manuel.

## En fin de patch
- Résumé joueurs dans `docs/PATCHS.md`, manuel (`node tools/manuel-jeu.mjs`), complétion (`node tools/completion.mjs`), carnet.
