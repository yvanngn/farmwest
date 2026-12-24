// 24/12 (demande de l'utilisateur : « go les 5 ») : combats plus stratégiques. 💡 tout ce fichier est une proposition de Claude.
// 1. Chaque ennemi a un coup spécial (tous les `tous` tours), 3. annoncé un tour avant (`annonce`), 4. avec des effets qui durent,
// 2. des faiblesses aux sorts, 5. un cri du boss à la moitié de ses PV. Textes 🆕 (registre, groupe « Combats »).
// effet : charge (gros coup), vol (prend un objet à manger), poison / saigne (dégâts à chaque tour), etourdit (le héros saute un tour),
//         divise (appelle un renfort de la même espèce), soin (se soigne), tous (frappe le héros et ses alliés), rage (plus fort jusqu'à la fin).
export const SPECIAUX = {
  slime_v: { tous: 3, effet: 'divise', n: 'Division' },
  slime_b: { tous: 3, effet: 'poison', n: 'Bave acide', tours: 3 },
  pig: { tous: 3, effet: 'charge', n: 'Coup de groin', mult: 1.8 },
  bandit: { tous: 3, effet: 'vol', n: 'Main leste' },
  sanglier: { tous: 3, effet: 'charge', n: 'Charge', mult: 2 },
  marmotte: { tous: 3, effet: 'saigne', n: 'Morsure', tours: 3 },
  chauve_souris: { tous: 3, effet: 'soin', n: 'Morsure vampire', soin: .25 },
  squelette: { tous: 3, effet: 'etourdit', n: 'Coup de tibia' },
  golem_mine: { tous: 4, effet: 'charge', n: 'Écrasement', mult: 2.2 },
  grand_sanglier: { tous: 3, effet: 'charge', n: 'Charge furieuse', mult: 2.2 },
  roi_slime: { tous: 3, effet: 'divise', n: 'Appel des slimes' },
  golem: { tous: 3, effet: 'etourdit', n: 'Séisme' },
  reine_araignee: { tous: 3, effet: 'poison', n: 'Venin', tours: 4 },
  grizzly: { tous: 3, effet: 'saigne', n: 'Coup de griffes', tours: 3, mult: 1.4 },
  millepattes: { tous: 3, effet: 'poison', n: 'Morsure de cristal', tours: 4 },
  dragon: { tous: 3, effet: 'tous', n: 'Souffle de feu', mult: 1.6 },
  hl_balton: { tous: 3, effet: 'vol', n: 'Main leste' }, hl_balton2: { tous: 3, effet: 'vol', n: 'Main leste' },
  hl_balton3: { tous: 3, effet: 'charge', n: 'Coup de crosse', mult: 1.8 }, hl_balton4: { tous: 3, effet: 'charge', n: 'Coup de crosse', mult: 1.8 },
  hl_billy: { tous: 3, effet: 'etourdit', n: 'Coup de lasso' }, hl_rosa: { tous: 3, effet: 'tous', n: 'Rafale', mult: 1.2 },
  lincoln: { tous: 3, effet: 'etourdit', n: 'Coup de crosse' },   // 24/12
  hl_vautour: { tous: 3, effet: 'saigne', n: 'Serres', tours: 3, mult: 1.3 }
};
// 2. faiblesses (dégâts × 1,6) et résistances (× 0,5) aux sorts
export const FAIBLE = 1.6, RESISTE = 0.5;
export const FAIBLESSES = {
  slime_v: { faible: 'feu' }, slime_b: { faible: 'feu' }, roi_slime: { faible: 'feu', resiste: 'glace' },
  golem: { faible: 'vent', resiste: 'feu' }, golem_mine: { faible: 'vent', resiste: 'feu' },
  squelette: { faible: 'feu' }, chauve_souris: { faible: 'vent' }, reine_araignee: { faible: 'feu' },
  grizzly: { faible: 'feu', resiste: 'glace' }, millepattes: { faible: 'vent', resiste: 'glace' },
  dragon: { faible: 'glace', resiste: 'feu' }, hl_vautour: { faible: 'vent' }, sanglier: { faible: 'glace' }, grand_sanglier: { faible: 'glace' }
};
export const POISON_PART = 0.06, SAIGNE_PV = 6, RAGE_MULT = 1.3;   // poison : 6 % des PV max par tour ; saignement : 6 PV par tour
export const COMBAT_TXT = {
  annonce: {
    charge: '⚠️ {nom} se ramasse pour une {coup}… Mets-toi en garde !',
    vol: '⚠️ {nom} lorgne ton sac…',
    poison: '⚠️ {nom} prépare sa {coup}…',
    saigne: '⚠️ {nom} montre les crocs…',
    etourdit: '⚠️ {nom} lève les bras pour un {coup}…',
    divise: '⚠️ {nom} se met à trembler…',
    soin: '⚠️ {nom} te fixe, affamé…',
    tous: '⚠️ {nom} prend une grande inspiration…'
  },
  charge: '💥 {coup} de {nom} : −{dmg} ❤️',
  vol: '🫳 {nom} te vole {objet} !', volRien: '🫳 {nom} fouille ton sac… rien à voler !',
  poison: '🟢 {coup} : tu es empoisonné(e) ({n} tours).', poisonTour: '🟢 Le poison te ronge : −{dmg} ❤️',
  saigne: '🩸 {coup} : tu saignes ({n} tours).', saigneTour: '🩸 Tu saignes : −{dmg} ❤️',
  etourdit: '💫 {coup} : tu es étourdi(e) !', etourdiTour: '💫 Tu es étourdi(e), tu perds ton tour.',
  divise: '🫧 {nom} appelle du renfort !', diviseRien: '🫧 {nom} tremble… mais personne ne vient.',
  soin: '🦇 {coup} : {nom} reprend {soin} ❤️',
  tous: '🔥 {coup} ! Tout le monde est touché.',
  faible: '✨ C’est très efficace !', resiste: '🛡️ Ça ne lui fait pas grand-chose…',
  rage: '😡 {nom} est à bout… et devient enragé !',
  gueri: '🌿 Ça va mieux : plus d’effet.'
};
