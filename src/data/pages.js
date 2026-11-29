// 29/11 (demande de l'utilisateur) : les 100 pages égarées du livre de la cabane. On les trouve en creusant les petits tas de
// terre (les « trous »), 2 % de chances par trou ; une page trouvée ne se retrouve plus. Bout à bout, elles racontent une histoire.
// Les textes sont à écrire dans l'éditeur (✏️ Textes → « Pages égarées ») : chaque ligne de PAGES_TEXTES est une page, dans l'ordre.
export const PAGES_TOTAL = 100, PAGES_CHANCE = 0.02;
export const PAGES_LINES = {
  intro: ['Le vieux livre posé sur la table est presque vide… Des pages ont été arrachées, puis égarées un peu partout.', 'Une cent de pages, perdues dans la terre. Qui sait ce qu’elles racontent ? Il faut creuser les petits tas pour les retrouver.'],
  trouve: 'Une page du vieux livre ! Elle était enfouie dans le tas.',
  fini: 'Les 100 pages sont retrouvées : le livre est complet.',
  vide: 'Pas encore retrouvée…'
};
export const PAGES_TEXTES = Array.from({ length: PAGES_TOTAL }, (_, i) => `Page ${i + 1} : (texte à écrire)`);
