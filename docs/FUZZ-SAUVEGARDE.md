# Sauvegardes anciennes ou abîmées — 04/12/2026 22:16:12

`node tools/fuzz-sauvegarde.mjs` : 338 variantes (champ absent, vidé, à null) chargées par `migrate()` puis 4 journées jouées dans Node. Version de sauvegarde 1.

**0 variantes posent problème, 0 causes distinctes.** « À null » est un cas extrême (sauvegarde abîmée) ; « sans … » correspond à une vraie partie ancienne.

