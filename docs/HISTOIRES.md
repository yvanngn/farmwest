# Histoires des habitants

**Le seul endroit à vérifier** avant de proposer ou d’écrire une histoire (décision de l’utilisateur, 25/12). Fichier généré par `node tools/histoires.mjs` d’après le code : ne pas le modifier à la main.

Une histoire peut prendre trois formes : **scènes de cœurs** (`src/data/heartscenes.js`, une scène par palier), **histoire en étapes** (`src/data/<nom>.js` qui exporte `…ETAPES`, avec son `src/systems/<nom>.js`), **discussions spéciales** branchées dans `src/systems/social.js`. Les quêtes qui lui rapportent de l’amitié viennent de `src/data/amitie.js`.

| Habitant | Scènes de cœurs | Histoire en étapes | Discussions spéciales | Quêtes | Rien encore |
|---|---|---|---|---|---|
| Luna (`luna`) | 3 Le carnet · 5 Le rêve · 8 Un coin de terre | lunafranck.js : 3 Les dettes de Franck · 5 Un rendez-vous important · 8 Celui qui tient Franck · 10 Franck renonce | lunaHistoire, lunaTalk, telegrapheOk | — |  |
| Manuel (`chef`) | — | manu.js : 3 Le grand ranch du Maire · 5 Les offres du Maire · 8 Ce que vise le Maire · 10 Le prix de Franck | manuCacheTalk, manuTalk | fete |  |
| Franck (`franck`) | — | lunafranck.js : 3 Les dettes de Franck · 5 Un rendez-vous important · 8 Celui qui tient Franck · 10 Franck renonce | franckTalk | — |  |
| Myst (`myst`) | — | myst.js : 3 Les bêtes perdues · 5 Un compagnon pour Myst · 8 D’où vient Myst | mystTalk, mystVetoTalk | veto |  |
| Hailey (`hailey`) | 3 Une pause · 5 Le jour de repos · 8 Merci | hailey.js : 3 Une clinique plus grande · 5 L’achillée des crêtes · 8 Une journée de repos · 10 Le secret de Hailey | haileyTalk | — |  |
| Igor (`igor`) | — | igor.js : 3 Du fer, beaucoup de fer · 5 Les fers à cheval · 8 La cheville · 10 La cheville de bois | igorGhostbuster, igorForgeTalk | forge |  |
| Ed (`ed`) | — | ed2.js : 3 Le coup de feu du soir · 5 La bagarre du saloon · 8 Un verre avec Ed · 10 Moitié barman, moitié cow-boy | edInviteTalk, edBarTalk, edMiTemps | — |  |
| Suzie (`suzie`) | — | famille.js : 3 Les moustaches de Bynou · 5 Jade est triste · 8 Le spectacle de l’école · 10 La fugue de Jade | suzieTalk | etal |  |
| Jade (`jade`) | — | famille.js : 3 Les moustaches de Bynou · 5 Jade est triste · 8 Le spectacle de l’école · 10 La fugue de Jade | jadeTalk, jadeFuguee | — |  |
| Sara (`sara`) | — | sara.js : 2 Amy · 4 Les leçons de Hailey · 6 L’essai · 8 Les cobayes · 10 La soigneuse de Farmwest | saraStory | — |  |
| Remy Gusto (`cuistot`) | — | remy.js : 3 Une vraie tenue de chef · 5 La raiponce · 8 Le dodo du Far West · 10 La lettre | remyTalk, cuistotTalk | — |  |
| Harry Fordson (`harry`) | 3 Le chantier · 5 Les enveloppes · 8 Le malaise · 10 Le mal des Fordson | harry.js : 2 Le carnet de mon père · 4 Les mauvais jours · 6 Les dettes · 9 Pour la maîtresse · 10 Le rabot de mon père | harryStory, coopTalk, harryTalk | lit, coffre, cabane2, maison, poulailler |  |
| Rouky (`rouky`) | — | — | roukyTalk | premierpoisson, collectionrouky, rouky |  |
| Eastwood (`cocher`) | — | ed.js : 3 Le vieux cheval · 5 Le soigner · 8 Le dressage · 10 Le cheval | edTalk | — |  |
| Golgolas (`golgolas`) | — | — | golgolasTalk | golgolas |  |
| Simplet (`mineur`) | — | simplet.js : 3 Au fond de la classe · 8 Le rocher de Simplet · 10 Ce qu’il y avait dessous | simpletTalk, minerTalk | grosrocher |  |
| Jojo (`jojo`) | 3 La ronde · 5 Mary · 8 L’étoile | jojo.js : 2 Le médaillon · 4 Des fleurs pour Rose · 6 Les leçons du shérif · 8 La vieille affaire · 10 L’étoile de Rose | roseTalk, primeTalk, jojoTalk | monstres |  |
| Gérald (`gerald`) | — | — | — | — | ✅ libre |
| Mikou (`mikou`) | — | — | — | — | ✅ libre |
| Michou (`michou`) | — | — | — | — | ✅ libre |
| Red Rhum (`redrhum`) | — | — | rrTalk | — |  |
| Ivan (`ivan`) | — | — | — | — | ✅ libre |
| Mary (`mary`) | — | — | — | — | ✅ libre |
| Mme Lilly Mytooth (`lilly`) | — | — | lillyFigurine | — |  |
| Lony (`lony`) | — | — | lonyTalk | lony |  |
| Junior (`apprenti`) | — | — | — | — | ✅ libre |
| Ackbar (`ackbar`) | — | — | ackbarTalk | — |  |

**Sans aucune histoire (6)** : Gérald, Mikou, Michou, Ivan, Mary, Junior.

Une histoire « en étapes » d’un habitant qui a aussi des scènes de cœurs doit les compléter sans les contredire : relire les deux.
