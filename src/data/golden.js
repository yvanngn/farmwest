// 22/12 (l'utilisateur) : le GOLDEN RICHARD, navire anglais échoué sur les rochers il y a quelques années. Ses lettres arrivent
// dans des bouteilles, au port et à la plage : l'équipage les a écrites avant le naufrage, perdu en mer, le bateau prenant déjà
// l'eau, chacun se sachant condamné. On dit que certains ont survécu (suite : niveaux 20 à 30, le monde des pirates).
// Auteurs et textes des lettres : propositions de Claude (🆕, à valider). Chances : 💡.
export const BOUTEILLE_CHANCE = .4, BOUTEILLE_ZONES = ['plage', 'port'];   // 💡 une bouteille certains jours, à l'un des deux endroits
export const LETTRES = [
  { id: 'gr_capitaine', n: 'Lettre du capitaine', de: 'Capitaine Edward Hale', t: ['À qui trouvera ceci : je suis le capitaine Edward Hale, du Golden Richard, parti de Bristol.', 'Le brouillard nous a pris il y a onze jours. Nos cartes ne valent plus rien. La coque prend l’eau et les pompes ne suffisent plus.', 'Si nous sombrons, sachez que mes hommes ont été braves jusqu’au bout.'] },
  { id: 'gr_second', n: 'Lettre du second', de: 'Thomas Wren, second', t: ['Le capitaine refuse de le dire, alors je l’écris : nous n’arriverons pas.', 'Nous avons vu des rochers au loin, peut-être une côte. Le vent nous y pousse, et la nuit tombe.', 'Ma chère Margaret, pardonne-moi d’être parti.'] },
  { id: 'gr_cuisinier', n: 'Lettre du cuisinier', de: 'Old Barnaby, cuisinier', t: ['Plus de farine, plus de sel, plus de rhum. Il me reste trois pommes et un fond de mélasse.', 'J’ai fait une tarte quand même. Les gars ont ri, pour la première fois depuis des jours.', 'Si quelqu’un mange un jour une tarte aux pommes en lisant ça, qu’il pense à nous.'] },
  { id: 'gr_mousse', n: 'Lettre du mousse', de: 'Billy, le mousse', t: ['J’ai douze ans. Le capitaine dit que je suis le plus courageux de tous.', 'Je ne crois pas. J’ai peur tout le temps. Mais je fais semblant, pour les autres.', 'Maman, si tu lis ça, je t’aime. J’aurais dû rester à la ferme avec toi.'] },
  { id: 'gr_navigateur', n: 'Lettre du navigateur', de: 'Josiah Crane, navigateur', t: ['Mes calculs étaient justes. C’est le compas qui ment : il tourne tout seul depuis la tempête.', 'Je jure qu’il y a quelque chose de mauvais à bord. Une caisse que le capitaine garde fermée.', 'Personne ne sait ce qu’elle contient. Pas même moi.'] },
  { id: 'gr_medecin', n: 'Lettre du médecin', de: 'Docteur Ambrose Pike', t: ['Trois hommes ont la fièvre. Je n’ai plus de quinine.', 'Je leur tiens la main la nuit, c’est tout ce que je peux encore faire.', 'On m’a appris à soigner. Personne ne m’a appris à attendre.'] },
  { id: 'gr_charpentier', n: 'Lettre du charpentier', de: 'Silas Moore, charpentier', t: ['J’ai bouché la brèche quatre fois. Le bois est pourri jusqu’au cœur.', 'Si je survis, je ne remonterai jamais sur un bateau. Je construirai des maisons, bien plantées sur la terre ferme.', 'Une maison, ça ne coule pas.'] },
  { id: 'gr_matelot', n: 'Lettre d’un matelot', de: 'Jack Finnegan, matelot', t: ['On a tiré à la courte paille pour savoir qui garderait la dernière chaloupe.', 'J’ai gagné. Je l’ai donnée à Billy et aux deux plus jeunes.', 'Je ne sais pas s’ils ont atteint la côte. J’espère que oui.'] },
  { id: 'gr_musicien', n: 'Lettre du violoniste', de: 'Pip Harrow, violoniste', t: ['Ce soir, j’ai joué sur le pont, pour que personne n’entende craquer la coque.', 'Les hommes ont chanté. Même le capitaine.', 'Si une chanson suffit à tenir un navire à flot, alors nous tiendrons encore un peu.'] },
  { id: 'gr_derniere', n: 'La dernière lettre', de: 'Sans signature', t: ['Les rochers. Nous les voyons maintenant, tout près.', 'Certains veulent sauter et nager vers la côte. Le capitaine reste à la barre.', 'Que Dieu garde ceux qui atteindront le rivage. Qu’ils racontent l’histoire du Golden Richard.'] }
];
export const GOLDEN_TXT = {
  bouteille: '🍾 Une bouteille rejetée par la mer ! Il y a un papier roulé dedans…',
  lettre: '📜 {n} — {de}',
  toutes: '🍾 Tu as retrouvé toutes les lettres du Golden Richard.',
  mur: '⚓ Le mur du Golden Richard : {n} / {total} lettres. Rapporte au comptoir celles que tu trouves.',
  musee: 'Le Golden Richard… Un navire anglais, échoué sur nos rochers il y a quelques années. La mer nous rend ses lettres, une à une.'
};
