// soon: true = patron pas encore disponible (affiché « Bientôt »). Seul le chaudron est en vente pour l'instant.
// Patrons vendus dans les magasins : acheter un patron apprend une recette (onglet 📜 Recettes).
// 💡 prix et ingrédients proposés par Claude, sauf le chaudron (50 $ chez le forgeron, demande de l'utilisateur).
export const PATTERNS = {
  p_coffre: { n: 'Plan du coffre', recipe: 'chest', price: 60, shop: 'carpenter', job: 'charpentier' },   // 18/11 : chez Harry Fordson (💡 prix)
  p_lit: { n: 'Plan du lit', recipe: 'lit', price: 80, shop: 'carpenter', job: 'charpentier' },
  p_pantalon: { n: 'Patron : pantalon de forgeron', recipe: 'pantalon_force', price: 150, shop: 'forge', job: 'forgeron', lvl: 7, forge: true },   // 25/11 : se forge au gros four d'Igor 💡 prix
  // 22/12 (demande de l'utilisateur) : 3 armes chères, à forger au gros four avec beaucoup de minerais (💡 prix, niveaux, dégâts)
  p_sabre: { n: 'Patron : sabre de cuivre', recipe: 'sabre_cuivre', price: 800, shop: 'forge', job: 'forgeron', lvl: 7, forge: true },
  p_epee_cobalt: { n: 'Patron : épée de cobalt', recipe: 'epee_cobalt', price: 3000, shop: 'forge', job: 'forgeron', lvl: 8, forge: true, aussi: ['lingot_fer', 'lingot_cobalt'] },
  p_armure_fer: { n: 'Patron : armure de fer', recipe: 'armure_fer', price: 1500, shop: 'forge', job: 'forgeron', lvl: 7, forge: true, aussi: ['lingot_fer'] },   // 24/12 💡
  p_armure_nickel: { n: 'Patron : armure de nickel', recipe: 'armure_nickel', price: 4000, shop: 'forge', job: 'forgeron', lvl: 8, forge: true, aussi: ['lingot_fer', 'lingot_nickel'] },
  p_armure_cobalt: { n: 'Patron : armure de cobalt', recipe: 'armure_cobalt', price: 7000, shop: 'forge', job: 'forgeron', lvl: 9, forge: true, aussi: ['lingot_cobalt', 'lingot_argent'] },
  p_hache_guerre: { n: 'Patron : hache de guerre', recipe: 'hache_guerre', price: 9000, shop: 'forge', job: 'forgeron', lvl: 9, forge: true, aussi: ['lingot_or', 'lingot_nickel', 'lingot_argent'] },
  p_chaudron: { n: 'Patron du chaudron', recipe: 'chaudron', price: 50, shop: 'forge', job: 'forgeron', soon: true },   // 20/11 : c'est Remy qui le donne (quête « La cuisine du chef »)
  p_bague: { n: 'Patron : bague de cuivre', recipe: 'bague_cuivre', price: 120, shop: 'forge', job: 'joaillier', soon: true },
  p_tisane: { n: 'Patron : tisane fleurie', recipe: 'tisane', price: 60, shop: 'stall', job: 'alchimiste', lvl: 2 },   // 25/11 : en vente au niveau 2 (courrier)
  p_bonnet: { n: 'Patron : bonnet de laine', recipe: 'bonnet', price: 80, shop: 'stall', job: 'couturier', lvl: 4 },   // 04/12 : en vente (tisseur)
  p_chapeau: { n: 'Patron : chapeau de paille', recipe: 'chapeau_paille', price: 50, shop: 'stall', job: 'couturier', lvl: 3 },   // 04/12 : tisseur 💡 prix
  p_foulard: { n: 'Patron : foulard', recipe: 'foulard', price: 120, shop: 'stall', job: 'couturier', lvl: 5 },
  p_gilet: { n: 'Patron : gilet de laine', recipe: 'gilet_laine', price: 300, shop: 'stall', job: 'couturier', lvl: 7 },
  p_pain: { n: 'Patron : pain maison', recipe: 'pain', price: 40, shop: 'bakery', job: 'cuisinier', pot: true, soon: true },
  p_ragout: { n: 'Patron : ragoût', recipe: 'ragout', price: 90, shop: 'butcher', job: 'cuisinier', pot: true, soon: true },
  p_soupe_poisson: { n: 'Patron : soupe de poisson', recipe: 'soupe_poisson', price: 90, shop: 'fishmonger', job: 'cuisinier', pot: true, soon: true }
};
// Plats du chaudron : on remue à la louche (rester appuyé) jusqu'à ce que la jauge soit pleine.
export const POT_RECIPES = {
  potion_vie: { out: 'potion_vie', q: 1, in: { paquerette: 3, wood: 2 }, job: 'alchimiste', lvl: 9 },   // 25/11 : appris auprès de Luna — 3 pâquerettes + 2 bois (validé)
  confiture_baies: { out: 'confiture_baies', q: 1, in: { berry: 4 }, job: 'cuisinier', base: true, lvl: 5 },   // connue avec le chaudron (+45 ⚡)   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  confiture_mures: { out: 'confiture_mures', q: 1, in: { mure: 3 }, job: 'cuisinier', base: true, lvl: 5 },   // 💡 3 mûres   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  confiture_baies_sucree: { out: 'confiture_baies_sucree', q: 1, in: { berry: 4, sucre: 1 }, job: 'cuisinier', base: true, lvl: 6 },   // 24/11 : + 1 sucre   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  confiture_mures_sucree: { out: 'confiture_mures_sucree', q: 1, in: { mure: 3, sucre: 1 }, job: 'cuisinier', base: true, lvl: 6 },   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  pain: { out: 'bread', q: 2, in: { flour: 2 }, job: 'cuisinier', lvl: 7 },   // lot 8 : 💡 niveaux   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  ragout: { out: 'ragout', q: 1, in: { beef: 1, carrot: 1 }, job: 'cuisinier', lvl: 7 },   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  omelette: { out: 'omelette', q: 1, base: true, in: { egg: 2 }, job: 'cuisinier', lvl: 4 },   // 26/12 (validé par l'utilisateur) 💡
  puree: { out: 'puree', q: 1, base: true, in: { pomme_de_terre: 3 }, job: 'cuisinier', lvl: 4 },
  carottes_roties: { out: 'carottes_roties', q: 1, base: true, in: { carrot: 3 }, job: 'cuisinier', lvl: 4 },
  soupe_citrouille: { out: 'soupe_citrouille', q: 1, base: true, in: { citrouille: 1, carrot: 1 }, job: 'cuisinier', lvl: 5 },
  poelee_girolles: { out: 'poelee_girolles', q: 1, base: true, in: { girolle_m: 2 }, job: 'cuisinier', lvl: 5 },
  omelette_cepes: { out: 'omelette_cepes', q: 1, base: true, in: { egg: 2, cepe_m: 1 }, job: 'cuisinier', lvl: 6 },
  gratin: { out: 'gratin', q: 1, base: true, in: { pomme_de_terre: 3, egg: 1 }, job: 'cuisinier', lvl: 6 },
  tourte: { out: 'tourte', q: 1, base: true, in: { beef: 1, pomme_de_terre: 2, carrot: 1 }, job: 'cuisinier', lvl: 7 },
  fricassee_morilles: { out: 'fricassee_morilles', q: 1, base: true, in: { morille_m: 2, egg: 1 }, job: 'cuisinier', lvl: 8 },
  soupe_poisson: { out: 'soupe_poisson', q: 1, in: { fish: 1, berry: 2 }, job: 'cuisinier', lvl: 6 },   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  // 04/12 (demande de l'utilisateur) : son propre pain, et le pop-corn ; connus avec le chaudron. 💡 quantités
  pain_ble: { out: 'pain_ble', q: 1, in: { wheat: 3 }, job: 'cuisinier', base: true, lvl: 7 },   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  pain_mais: { out: 'pain_mais', q: 1, in: { corn: 2 }, job: 'cuisinier', base: true, lvl: 6 },   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  popcorn: { out: 'popcorn', q: 1, in: { corn: 1 }, job: 'cuisinier', base: true, lvl: 6 },   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
  // 04/12 : tout poisson se cuit (« fish » = n'importe quel poisson, voir pots.js)
  poisson_grille: { out: 'poisson_grille', q: 1, in: { fish: 1 }, job: 'cuisinier', base: true, lvl: 6 }   // 25/12 (l'utilisateur : trop de recettes dès le début) : niveau étalé 💡   // 25/12 (l'utilisateur) : on cuisine vers le niveau 5 (chaudron), pas avant
};
export const POT_STIR = 0.1;     // jauge gagnée par coup de louche (10 coups)
export const MAX_POTS = 3;
