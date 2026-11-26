# Optimisation des modèles et des tokens — Farmwest

Règle de l'utilisateur (26/11) : Claude choisit lui-même le modèle le moins cher qui suffit à chaque tâche.

## Ce qui est possible (et ce qui ne l'est pas)
- Le modèle de la conversation principale est choisi par l'utilisateur (sélecteur de modèle) : Claude ne peut pas le changer lui-même.
- Claude peut **déléguer** une sous-tâche à un agent (outil Agent) en fixant son modèle : `haiku` (le moins cher), `sonnet`, `opus`, `fable`.
- Un agent repart de zéro (relit le contexte) : il ne fait gagner que si la sous-tâche est **grosse et autonome**. Pour une lecture courte (un fichier, un `grep`), le faire soi-même coûte moins cher.

## Barème (du moins cher au plus cher)
| Tâche | Comment |
|---|---|
| Lire 1 à 3 fichiers, chercher un mot | Soi-même : `grep -n`, `sed -n 'a,bp'`, jamais un fichier entier |
| Balayer beaucoup de fichiers pour trouver où est quelque chose | Agent `Explore`, modèle `haiku`, demander seulement la conclusion (fichier + ligne) |
| Résumer un long document, lister des répliques 🆕, relire un journal de test | Agent modèle `haiku` |
| Correction simple bien localisée, texte, réglage de valeur | Soi-même, ou agent `sonnet` si c'est long et répétitif |
| Nouvelle fonctionnalité, multijoueur, réseau, bug difficile | Modèle principal (Opus), pas de délégation |
| Planifier un gros lot (plusieurs systèmes) | Agent `Plan`, modèle `sonnet` ; validation finale par le modèle principal |
| Tests longs / robot / simulation d'équilibrage | Lancer en arrière-plan, ne lire que le résumé (`tail`) |

## Bonnes pratiques d'économie
1. Réflexion courte ; réponses brèves en français.
2. Lire seulement les morceaux utiles (`grep -n` puis `sed -n`), jamais deux fois le même passage.
3. Un seul test : celui du système touché ; robot et tests à deux tournent dans l'Action.
4. Sorties de commandes coupées (`| tail -20`, `-q`, `--silent`).
5. Captures d'écran seulement si indispensables (une image coûte cher).
6. Regrouper les commandes dans un seul appel Bash quand elles s'enchaînent.
7. Pas d'agent pour une tâche de moins de ~5 lectures ; un agent `haiku` au-delà.
8. Le carnet : ne lire que la dernière séance (`tail`), pas tout le fichier.
9. Gros fichiers générés (`docs/DIALOGUES.md`, `index.html`, `sw.js`) : ne jamais les lire, les régénérer.
10. Si l'utilisateur demande une simple lecture ou un résumé, lui suggérer en une ligne qu'un modèle moins cher (Haiku/Sonnet) suffit pour cette conversation.
