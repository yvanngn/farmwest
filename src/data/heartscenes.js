// 27/11 (nuit, chantier « Habitants vivants », lot 5) : scènes de cœurs. Quand on parle à un habitant qui a atteint
// h cœurs et dont on n'a pas encore vu la scène, elle se joue d'abord (une fois). Il offre ensuite un cadeau (gift).
// ⚠️ Les textes ci-dessous sont des PROPOSITIONS 💡 de Claude (tirées des traits déjà écrits de chaque habitant) :
// ils sont 🆕 et restent à valider ou réécrire par l'utilisateur dans l'éditeur des textes. Les autres habitants n'ont
// pas encore de scène : à écrire (même format).
const HEART_LEVELS = [3, 5, 8];
export const HEART_SCENES = {
  // 18/12 (l'utilisateur) : l'histoire de Harry, en quatre temps (3, 5, 8 cœurs ; son secret à 10 cœurs) ; sa recette : un beau lit
  harry: [
    { h: 3, title: 'Le chantier', lines: ['Encore une charpente à finir avant ce soir… Tu peux me tenir ces poutres ?', 'Ouf. Merci. Ça faisait longtemps que je ne m’étais pas assis cinq minutes.', 'Tiens, prends ce plan : un beau lit, comme les faisait mon père. Tu le mérites.'], recette: 'beau_lit' },
    { h: 5, title: 'Les enveloppes', lines: ['Tu m’as vu donner cette enveloppe à Manu ?', 'C’est rien. Une vieille dette. Je rembourse un peu chaque semaine.', 'N’en parle à personne, d’accord ?'] },
    { h: 8, title: 'Le malaise', lines: ['J’ai eu un malaise à l’atelier. Rien de grave.', 'Hailey m’a donné mon remède. Il coûte une fortune, mais sans lui…', 'Je t’expliquerai, un jour. Promis.'] },
    { h: 10, title: 'Le mal des Fordson', lines: ['Tu as le droit de savoir. Chez les Fordson, les hommes ont tous le même mal. On l’appelle le mal des Fordson.', 'Mon père l’avait, et son père avant lui. Pas de guérison : juste ce remède, très cher.', 'C’est pour ça que je dois tant à Manu. Et pour ça que je voudrais fonder une famille, tant que je peux.', 'Tu es {le seul|la seule} à savoir. Garde-le pour toi.'] }
  ],
  hailey: [
    { h: 3, title: 'Une pause', lines: ['Tu tombes bien… J’allais justement m’asseoir cinq minutes.', 'Tu veux bien rester ? Juste le temps d’un café. Ça me change des urgences.'], gift: 'tisane' },
    { h: 5, title: 'Le jour de repos', lines: ['J’ai fait une chose incroyable : j’ai pris ma journée.', 'Je me suis promenée en forêt. J’avais oublié l’odeur des arbres.', 'C’est un peu grâce à toi. Tu me rappelles qu’il y a une vie à côté.'], gift: 'lavande' },
    { h: 8, title: 'Merci', lines: ['J’ai parlé au Maire. Une deuxième infirmière va venir m’aider.', 'Je crois que sans tes visites, je n’aurais pas tenu.', 'Alors… merci. Vraiment.'], gift: 'berry_cooked' }
  ],
  luna: [
    { h: 3, title: 'Le carnet', lines: ['Regarde : je note tout ce que je vois pousser chez toi.', 'Avant, j’écrivais des lignes de code. Maintenant, j’écris des dates de semis. C’est mieux.'], gift: 'carrot_seed' },
    { h: 5, title: 'Le rêve', lines: ['Un jour, j’aurai ma ferme à moi. Petite, mais à moi.', 'Tu crois que c’est idiot, de tout quitter pour ça ?', '… Non ? Merci. Toi, tu l’as fait.'], gift: 'wheat_seed' },
    { h: 8, title: 'Un coin de terre', lines: ['J’ai trouvé un petit terrain, pas loin du quartier.', 'Je n’y serais jamais arrivée sans tes conseils.', 'Viens voir mes premières pousses, quand tu veux !'], gift: 'bread' }
  ],
  jojo: [
    { h: 3, title: 'La ronde', lines: ['Je fais ma ronde. Le village est calme, et c’est très bien comme ça.', 'Un shérif qui s’ennuie, c’est un village qui va bien.'], gift: 'bread' },
    { h: 5, title: 'Mary', lines: ['Ma fille, Mary, passe ses soirées à la bibliothèque.', 'Je suis fier d’elle. Je ne le lui dis pas assez.'], gift: 'tisane' },
    { h: 8, title: 'L’étoile', lines: ['Tu sais ce que veut dire cette étoile ? Protéger les gens d’ici.', 'Toi aussi, à ta façon, tu prends soin du village.', 'Si un jour tu as besoin de moi, ma porte est ouverte.'], gift: 'croissant' }
  ]
};
