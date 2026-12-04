# Test à deux — 04/12/2026 10:45:05

`node tools/duo.mjs 60` : deux joueurs sur le vrai serveur de jeu (PostgreSQL), 60 minutes de jeu ensemble.

**Aucun écart** sur 17 vérifications.

- ✅ A crée une partie à plusieurs — code FERME-DNBG, ferme 0
- ✅ B rejoint la même partie par le code — ferme 1
- ✅ chacun a sa ferme — A : 0, B : 1
- ✅ chacun voit l’autre dans la partie — A voit B : true, B voit A : true
- ✅ visite : B chez A voit les arbres de A — A : 833, vu par B : 833
- ✅ A voit B arriver sur sa ferme — {"scene":"farm","x":16.5,"y":30}
- ✅ A : le bois tombé reçoit un identifiant partagé — 1 tas
- ✅ B voit le bois posé par A
- ✅ B ramasse le bois de A (+3) — B : 0 → 3
- ✅ le bois disparaît chez A — encore au sol chez A : 0
- ✅ A ne récupère pas le bois ramassé par B — A : 0 → 0
- ✅ heure partagée pendant 60 min de jeu (10 relevés) — écart max 0 min, jours différents : 0 fois
- ✅ A couché seul : la nuit ne passe pas (il attend B) — jour 1 → 1
- ✅ les deux couchés : le serveur passe la nuit chez les deux — A : jour 2 367 min, B : jour 2 367 min
- ✅ même heure au réveil — A 367, B 367
- ✅ aucune erreur JavaScript chez A
- ✅ aucune erreur JavaScript chez B

## Heure relevée chez A et B (jour, minute)

| s | A | B |
|---|---|---|
| 0 | j1 425 | j1 425 |
| 15 | j1 444 | j1 444 |
| 30 | j1 464 | j1 464 |
| 45 | j1 483 | j1 483 |
