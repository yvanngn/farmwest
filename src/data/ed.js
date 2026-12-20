// 19/12 (histoire de l'utilisateur, décidée à l'oral) ; 20/12 (l'utilisateur) : elle passe d'Ed au COCHER (Ed devient l'ancien chasseur de primes, data/ed2.js). Le fil : un vieux cheval.
// 3 : le vieux cheval abandonné qui erre près du ranch ; l'approcher en douceur avec des carottes · 5 : le soigner (avec Myst ou Hailey)
// · 8 : le dressage, dans l'enclos du ranch · 10 : il nous le confie, au choix contre de l'argent ou contre son vieux harnais de cocher,
// en 4 morceaux (montagne, plage, carrière sous un caillou, caverne dans une salle tirée au hasard). Le cheval devient la monture du héros.
// 🆕 textes de Claude, à valider ; 💡 quantités, prix et lieux.
export const ED_ETAPES = [
  { id: 'cheval', h: 3, titre: 'Le vieux cheval',
    lignes: ['Tu sais, avant la gare, je conduisais la diligence sur les grandes pistes. Des années, avec mes chevaux.', 'Il y a un vieux cheval abandonné qui erre près du ranch. Personne ne l’approche : il a peur de tout.', 'Prends 5 carottes et approche-le tout doucement. Sans geste brusque.'],
    fin: ['Il t’a laissé l’approcher ? Alors il a encore confiance en quelqu’un.', 'Merci. Ça me fait du bien de savoir qu’il n’est plus tout seul.'] },
  { id: 'soin', h: 5, titre: 'Le soigner',
    lignes: ['Le vieux cheval boite, et il a maigri. Il faudrait le soigner.', 'Va voir Hailey ou Myst, avec 2 tisanes fleuries : elles sauront lui préparer un remède.', 'Ensuite, donne-le-lui toi-même. C’est toi qu’il connaît.'],
    fin: ['Il marche mieux ? Il mange ? Tant mieux.', 'Tu sais quoi ? On pourrait l’emmener dans l’enclos du ranch. Il y serait bien.'] },
  { id: 'dressage', h: 8, titre: 'Le dressage',
    lignes: ['Le vieux cheval est dans l’enclos du ranch, maintenant. Il a repris des forces.', 'Il n’a pas porté de cavalier depuis longtemps. Monte-le, dans l’enclos, et garde ton équilibre : il va essayer de te faire tomber.'],
    fin: ['Tu as tenu ! Il t’accepte sur son dos.', 'Ça me rappelle mes années de cocher. On ne fait pas confiance à un cheval : on la gagne.'] },
  { id: 'confie', h: 10, titre: 'Le cheval',
    lignes: ['Je voulais te dire… Ce vieux cheval te fait confiance, maintenant.', 'Je ne peux plus m’en occuper, avec la diligence à mener. Je veux bien te le confier.', 'Mais je ne le donne pas comme ça. Soit tu me le paies, soit tu me rends un service. Un long.'],
    harnais: ['Mon vieux harnais de cocher. Je l’ai perdu en morceaux, sur les pistes, il y a longtemps.', 'Un morceau dans la montagne, un sur la plage, un dans la carrière, sous un caillou, et le dernier dans une salle de la caverne.', 'Rapporte-moi les 4 morceaux, et le cheval est à toi.'],
    attente: ['Alors, ce harnais ? Il me manque encore des morceaux.'],
    fin: ['Il est à toi. Prends bien soin de lui.', 'Tu le trouveras dans ton sac : touche-le pour monter en selle ou descendre.'] }
];
export const ED_TXT = {
  payer: '💰 Payer {prix} $', service: '🧰 Retrouver le harnais', plusTard: 'Plus tard.',
  pasAssez: 'Il te faut {prix} $ pour le cheval.',
  carottes: '🥕 Le vieux cheval recule. Il te faut 5 carottes pour l’approcher.',
  titreApproche: 'Le vieux cheval', aideApproche: 'Ne bouge plus : laisse-le venir à toi.',
  titreDressage: 'Le dressage', aideDressage: 'Garde ton équilibre sur son dos.',
  approche: '🐴 Le vieux cheval mange les carottes dans ta main.',
  dresse: '🐴 Le vieux cheval t’accepte sur son dos !',
  soinDemande: ['Un remède pour le vieux cheval du cocher ? Apporte-moi 2 tisanes fleuries, je m’en occupe.'],
  soinFait: ['Voilà le remède. Donne-le-lui toi-même, il te fait confiance.'],
  remede: '🧪 Tu donnes le remède au vieux cheval. Il a l’air d’aller mieux.',
  fautRemede: '🐴 Le vieux cheval boite. Il lui faut un remède (Hailey ou Myst).',
  morceau: '🧰 Un morceau du harnais du cocher ! ({n}/4)',
  monte: '🐴 En selle !', descend: '🐴 Tu descends de cheval.', dedans: '🐴 Pas de cheval à l’intérieur !',
  monter: '🐴 Monter / descendre'
};
// 💡 Prix du cheval : la simulation (docs/EQUILIBRAGE.md) donne 11 000 à 40 000 $ vers le jour 75 (10 cœurs) : 5 000 $ ne pèse pas assez.
export const ED_PRIX = 12000;
export const ED_CAROTTES = 5, ED_TISANES = 2;
// Où est le vieux cheval : il erre au nord-est du ranch, puis (soigné) attend dans l'enclos 💡
export const CHEVAL_ERRANT = { scene: 'ranch', x: 37, y: 10.5, ax: 2.5, ay: 1.6 }, CHEVAL_ENCLOS = { scene: 'ranch', x: 10, y: 20 };
// Les morceaux du harnais 💡 : montagne et plage à une place fixe ; carrière et caverne tirées au hasard
export const HARNAIS = { montagne: { scene: 'montagne', x: 26, y: 20 }, plage: { scene: 'plage', x: 25, y: 8 } };
// Vitesse à cheval (multiplie la marche) 💡
export const MONTURE_MULT = 1.7;
