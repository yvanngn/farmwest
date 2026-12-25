export const LOOK_OPTS = {
  skin: ['#f6d2b0', '#e8b48c', '#c98d62', '#8d5a3b', '#5c3a24'],
  body: ['h', 'f'],
  hair: [0, 1, 2, 3, 4, 5],
  hairC: ['#3b2414', '#7a4a22', '#d9a34a', '#f2e2a0', '#c0402a', '#4a5ad0', '#222'],
  shirt: ['#d04a3a', '#3a7ad0', '#4ab04a', '#e8c04a', '#a04ad0', '#f0f0f0', '#333', '#e07ab0'],
  bottom: ['pant', 'skirt', 'robe'],
  pants: ['#3a4a8a', '#5a3a22', '#2a2a2a', '#4a7a4a', '#8a8a8a', '#a03a3a']
};
// Farmwest 7e bis : vêtements western (vides = aucun)
export const WEST_OPTS = {
  hat: ['', 'cowboy', 'melon', 'paille'],
  vest: ['', '#5a3a2a', '#2a2a2a', '#a8432f', '#c9a84a', '#3a5a3a'],
  bandana: ['', '#a8302b', '#3a5a8a', '#e8c04a', '#2a2a2a', '#e07ab0'],
  overalls: ['', '#3a5a9a', '#4a8a3a', '#8a5a32', '#a8302b'],
  backpack: ['', '#a8774a', '#5a3a22', '#3a5a3a'],   // 17/11 : salopette (verte par défaut)
  plaid: [false, true], chaps: [false, true], spurs: [false, true]
};
export const HAT_NAMES = { '': 'Aucun', cowboy: 'Cow-boy', melon: 'Melon', paille: 'Paille' };
export const YESNO = { plaid: ['Unie', 'À carreaux'], chaps: ['Sans', 'Jambières'], spurs: ['Simples', 'À éperons'] };
export const HAIR_NAMES = ['Court', 'Long', 'Épis', 'Chignon', 'Queue', 'Couettes'];
export const BODY_NAMES = { h: 'Homme', f: 'Femme' };
export const BOTTOM_NAMES = { pant: 'Pantalon', skirt: 'Jupe', robe: 'Robe de saloon' };
export const SEASONS = ['Printemps', 'Été', 'Automne', 'Hiver'];
export const SAISON_ICONE = ['🌸', '☀️', '🍂', '❄️'];   // 25/12 : interface « coffret » (date courte)
export const WEATHER_LABELS = { sun: '☀️ Soleil', cloud: '⛅ Nuageux', rain: '🌧️ Pluie', storm: '⛈️ Orage', snow: '❄️ Neige', drought: '🏜️ Sécheresse' };

// 26/11 (demande de l'utilisateur) : couleurs de peau et d'yeux proposées au joueur.
export const HERO_SKIN = ['#f6d2b0', '#f4c8a0', '#e8b088', '#d2956a', '#a9704a', '#7a4e30'];
export const HERO_EYE = ['#3a6aa8', '#4a8a4a', '#6a4a2a', '#2a2a2a', '#7a4aa8', '#a83a3a'];
// 26/11 (demande de l'utilisateur) : couleurs des vêtements (chemise à carreaux et salopette ; la 1re = celle d'origine).
export const HERO_SHIRT = ['#c0342e', '#3a7ad0', '#3f9a4a', '#e0b03a', '#8a4ad0', '#e8e4d8', '#3a3a3a', '#e07ab0'];
export const HERO_OVERALLS = ['#3f62a8', '#3a7a3a', '#8a5a32', '#a8302b', '#4a4a52', '#6a4aa0'];
