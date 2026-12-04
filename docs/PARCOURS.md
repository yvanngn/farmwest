# Parcours du joueur dans Farmwest

Ce qu'on peut faire, ce qu'on doit faire et combien de temps ça prend, de l'arrivée en train à la fin de la première année.
**But : que le joueur ait toujours quelque chose à faire, sans trop de choses en même temps.**
À jour au **04/12/2026 (v0.6.29, décisions d'équilibrage appliquées)**, refait en entier d'après le code et les simulations du robot joueur (vrais systèmes du jeu :
`tools/joueur.mjs`, `tools/simu-massive.mjs`). Les jours indiqués sont des **médianes** sur 25 parties du profil *moyen* (1 h de jeu
par jour réel) ; détail et dispersion : `docs/EQUILIBRAGE-MASSIF.md` ; constats et propositions : `docs/RAPPORT-EQUILIBRAGE.md`.
Pour le remettre à jour : relancer `node tools/simu-massive.mjs 25 120` et reporter les jours de la frise.

## Les repères de temps
- **Une journée** (6 h → 1 h du matin) ≈ **15 min réelles** (1 min de jeu = 0,78 s). Un mois (une saison) = 30 jours ; une année = 120 jours.
- **Joueur tranquille** : 30 min par jour réel ≈ 2 journées de jeu. **Moyen** : 1 h ≈ 4 journées. **Acharné** : 2 h ≈ 8 journées.
- **L'énergie** : 100, puis **120 au niveau 5** (lettre du Maire). La nuit (lit ou tente) la rend en entier. Pas couché à 1 h → clinique (−10 % d'argent).
- **Un coup** de hache ou de pioche coûte **0,65 ⚡** (0,4 dès le fer). Un arbre : 8 coups ; un caillou : 6 coups (gros : 9, rocher : 14).
- **En pratique, l'énergie est épuisée vers 9 h du matin** (≈ 3 h de jeu actif) : le reste de la journée sert à cueillir, cuisiner, manger, pêcher, parler, vendre.
- **Un coup de marteau** (réparations) coûte 0,2 ⚡ ; cueillir (couteau), parler, vendre et cuisiner ne coûtent rien.
- **L'argent de l'étal** arrive la nuit (coursier). **Les objets laissés au sol disparaissent la nuit** (sauf les outils).

## Semaine 1 : la semaine du Maire (un guide, pas une obligation)
Une lettre du Maire chaque matin dans la boîte aux lettres, avec 1 à 3 objectifs et une récompense. Le joueur moyen la finit **vers le jour 7 à 10**.

| Jour | Ce qui se passe (jour médian de la 1re fois) |
|---|---|
| 1 | Arrivée devant la ferme ; **tente** ; **pioche** (contre la grange) et **hache** (dans le grand arbre) ; carrière, centre-ville, place, ranch ; bois et pierres. |
| 2 | **Igor apporte le marteau** (jour 1 ou 2) ; **fête du Maire** au ranch le soir (on y rencontre les habitants) ; **couteau** (Remy, four réparé : 30 pierres + 15 bois) ; plan du **chaudron** ; fleurs. |
| 3 | **Chaudron** fabriqué (10 pierres + 5 bois) et posé ; 1re **demande du panneau**. |
| 4 | **Cabane retapée** (40 bois + 15 pierres au marteau) ; 1re **confiture** ; 1er objet à l'**étal** ; établi. |
| 5 | Niveau 4 ; **courrier des graines** (niveau 3) ; 1er cadeau à un habitant. |
| 6 | **Plage** et **Rouky** (lettre au niveau 4) ; champignons. |
| 7 | **Grange rafistolée** (100 bois + 60 pierres) → **faucille** et **pelle** ; lettres de **Golgolas** et du **gros rocher** (niveau 5). |

## Jours 8 à 30 : le premier mois
- **Jour 8** : lettre du shérif (niveau 5) → **épée** chez Jojo → **caverne** (combats au tour par tour). Le joueur perd souvent (voir le rapport) : y aller bien nourri.
- **Jour 8** : **champ** (bêcher à la pelle, semer, récolter à la faucille le lendemain) ; c'est l'activité la plus rentable par énergie.
- **Jour 9** : zone de **Golgolas** (météorite de 5 000 coups de pioche, puis 500 bois, 500 pierres, 200 champignons).
- **Jour 13** : 1re récolte de blé ; **jour 14** : **canne à pêche** (os trouvé dans un petit tas, donné à Rox) → pêche.
- Chaque jour : demande du panneau (la meilleure source d'argent), cueillette, cuisine, tas à creuser, carrière (6 cailloux repoussent par jour), bois.
- **Niveaux** (moyen) : 5 au jour 9, 6 au jour 12, 7 au jour 24.

## Jours 31 à 120 : le reste de l'année
- **Jour 33** (niveau 7) : lettre d'**Igor** → **forge** (gros four : 60 pierres + 30 bois ; patron du pantalon de forgeron : 150 $ ; tissu des monstres).
- Niveau 8 (jour 57) : le **musée** accepte les objets trouvés dans les tas.
- Niveau 9 (jour 64) ; **niveau 10 vers le jour 92** (moyen ; ≈ 23 jours réels à 1 h par jour).
- **Peu de nouveautés** dans cette période (≈ 10 à 20 en 90 jours) : c'est le creux relevé par le rapport d'équilibrage.
- **Poulailler** : dès le **niveau 3**, 1 500 $ chez Harry ; puis **3 poules** au plus (150 $) ; chenil (1 000 $, niv 3), porcherie (2 500 $, niv 4), bergerie (3 500 $, niv 5).
- **Tisseur** (dès le niveau 3) : patrons au magasin général, vêtements à vendre ; **niveau 6** : patron du **sac en toile** (+2 places).
- Non atteints en 120 jours : **dédale profond** (énorme rocher de 10 000 coups), **zoo** (niveau 12, au-delà du plafond actuel de 10).

## L'énergie et la nourriture
- Énergie : 100 par jour, épuisée vers 9 h en jouant (≈ 150 coups d'outil).
- Nourriture : confiture de baies (4 baies) ou de mûres (3 mûres) = **+58 ⚡** ; 11 buissons et 5 ronces (**3 à 5 fruits**, repoussent en 2 jours). Les champignons se mangent aussi (un peu de vie).
- En pratique, **5 à 12 ⚡ regagnés par jour** en mangeant : la nourriture rallonge peu la journée.

## L'argent
| Source (joueur moyen) | Par jour |
|---|---|
| Demande du panneau (× 2,5 à 4 la valeur des objets) | ≈ 20-30 $ |
| Cueillette (valeur des fruits, fleurs, champignons) | ≈ 13 $ |
| Bois et pierres (servent surtout aux réparations) | ≈ 7 $ |
| Étal, marchands (rachat à 20 %) | ≈ 1-2 $ |
≈ 60 $ par jour le 1er mois, ≈ 30 $ ensuite ; 4 000 à 5 500 $ au jour 120, peu de dépenses.

## À plusieurs
- On rejoint une partie avec un **personnage neuf**, lié à cette partie (heure du serveur dès l'arrivée).
- Même heure pour tous ; la nuit passe quand tous les joueurs sont couchés (ou à 1 h).
- Objets au sol visibles par tous (le premier qui les ramasse les a), visites de fermes, duels, Farm Ball, échanges.
- L'économie de chacun est indépendante (étal, panneau, cours) ; seuls les échanges et le marché entre joueurs relient les joueurs.
