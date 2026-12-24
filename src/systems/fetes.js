// 04/12 (demande de l'utilisateur, patch 0.7) : les fêtes de l'année. Chaque année, à la fin de la saison :
//   - printemps : FÊTE DES FLEURS, dans la grande clairière avant la forêt (⏳ décrite plus tard par l'utilisateur) ;
//   - été : FÊTE DE LA PLAGE (musique) : 1 ou 2 concours tirés au hasard ;
//   - automne : HALLOWEEN au centre-ville : 5 monstres tirés parmi 12, un habitant au hasard derrière chaque costume ;
//   - hiver : NOËL au ranch : sapin, cadeaux, 2 mini-jeux tirés parmi 6, à jouer contre chaque habitant.
// Ce qui change d'une année à l'autre (jeux, monstres, qui est déguisé, place des décors) est tiré avec une graine = l'année :
// le même tirage pour tous les joueurs d'une partie. Le Maire explique la règle à chaque fois. Logique pure (testable).
import { add } from './inventory.js';
import { ITEMS } from '../data/items.js';

export const FETES = {
  fleurs: { n: 'Fête des fleurs', i: '🌸', saison: 0, jour: 28, scene: 'ranch', scenes: ['town', 'ranch', 'quartier'], de: 600, a: 1260, pret: true },   // 04/12 : cache-cache avec Jade, concert au ranch, une centaine de trous
  plage: { n: 'Fête de la plage', i: '🎶', saison: 1, jour: 28, scene: 'plage', de: 600, a: 1260, pret: true },
  halloween: { n: 'Halloween', i: '🎃', saison: 2, jour: 30, scene: 'town', de: 1080, a: 1440, pret: true },
  noel: { n: 'Noël', i: '🎄', saison: 3, jour: 25, scene: 'ranch', de: 900, a: 1380, pret: true },
};
// Mini-jeux de Noël (2 tirés parmi ceux qui sont prêts) et concours de la plage (1 ou 2 tirés)
export const JEUX_NOEL = { chifoumi: 'Chifoumi ✊', morpion: 'Morpion ⭕', puissance4: 'Puissance 4 🔴', pendu: 'Pendu 🪢', pong: 'Pong 🏓', picross: 'Picross 🧩', flechettes: 'Fléchettes 🎯' };
export const JEUX_PRETS = ['chifoumi', 'morpion', 'puissance4', 'pendu', 'pong', 'picross', 'flechettes'];   // 04/12 : les six jeux sont prêts
export const CONCOURS = { reflexe: 'Concours de réflexe ⏱️', mangeur: 'Concours du plus gros mangeur 🍔', peche: 'Concours de pêche 🎣', beaute: 'Concours de beauté 💃', course: 'Course 🏃', coquillage: 'Lancer de coquillage 🐚' };
export const CONCOURS_PRETS = ['reflexe', 'mangeur', 'peche', 'beaute', 'course', 'coquillage'];   // 04/12 : les six concours sont prêts
export const MONSTRES = { loupgarou: 'Loup-garou 🐺', vampire: 'Vampire 🧛', momie: 'Momie 🤕', meduse: 'Méduse 🐍', kraken: 'Kraken 🐙', zombie: 'Zombie 🧟', mortvivant: 'Mort-vivant 💀', squelette: 'Squelette ☠️', diable: 'Diable 😈', extraterrestre: 'Extraterrestre 👽', insecte: 'Insecte géant 🪲', gorille: 'Gorille 🦍' };
export const NB_MONSTRES = 5;
export const PETITS_LOTS = ['croissant', 'confiture_baies', 'tisane', 'bread', 'egg', 'bonbons'];   // 💡 un petit lot par victoire
export const POCHETTE = { argent: 100, objets: 4 };   // 💡 pochette surprise : 100 $ et 4 objets tirés au hasard

const dayOf = S => S.day || 1;
export const anneeDe = S => S.year || 1;
export const scenesDe = id => FETES[id].scenes || [FETES[id].scene];
export const dansFete = (S, id) => scenesDe(id).includes(S.scene);
// Graine de l'année et de la fête : tirage identique pour tous les joueurs d'une partie (même année)
export function graine(annee, cle) { let h = 2166136261; for (const c of cle + ':' + annee) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function hasard(seed) { let s = seed || 1; return () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296; }
export const piocher = (liste, n, rnd) => { const a = [...liste]; for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

// Fête du jour (et à l'heure de la fête), ou null
export function feteDuJour(S) { for (const [id, F] of Object.entries(FETES)) if (F.pret && (S.season || 0) === F.saison && dayOf(S) === F.jour) return id; return null; }
export function feteEnCours(S) { const id = feteDuJour(S); if (!id) return null; const F = FETES[id]; return S.minute >= F.de && S.minute < F.a ? id : null; }

// Ce qui est tiré pour la fête de cette année
export function tirage(S, id, habitants = []) {
  const an = anneeDe(S), rnd = hasard(graine(an, id));
  if (id === 'noel') return { jeux: piocher(JEUX_PRETS, 2, rnd) };
  if (id === 'plage') return { concours: piocher(CONCOURS_PRETS, rnd() < .5 ? 1 : 2, rnd) };
  if (id === 'halloween') { const m = piocher(Object.keys(MONSTRES), NB_MONSTRES, rnd), qui = piocher(habitants, NB_MONSTRES, rnd); return { costumes: Object.fromEntries(qui.map((h, i) => [h, m[i]])) }; }
  return {};
}
// Progression de la fête de cette année (dans la sauvegarde)
export const etat = (S, id) => { const k = anneeDe(S) + ':' + id, F = (S.fetes ||= {}); return (F[k] ||= { regle: false, gagnes: [], trouves: [], essais: [], pochette: false }); };

// Récompenses
export function petitLot(g, rnd = Math.random) { const id = PETITS_LOTS[(rnd() * PETITS_LOTS.length) | 0]; if (ITEMS[id]) add(g, id, 1); return id; }
export function donnerPochette(g) { add(g, 'pochette_surprise', 1); return 'pochette_surprise'; }
// Ouvrir une pochette surprise : de l'argent et quelques objets tirés parmi les petits lots et des objets un peu rares
// 04/12 : la petite pochette (quête des poissons de Rouky) : 30 $ et un petit objet.
export const PETITE_POCHETTE = { argent: 30, objets: 1 };
export function ouvrirPochette(g, rnd = Math.random, id = 'pochette_surprise') {
  const S = g.S; if (!(S.inv && S.inv[id] > 0)) return null;
  const P = id === 'petite_pochette' ? PETITE_POCHETTE : POCHETTE;
  add(g, id, -1); S.money += P.argent;
  const pool = (id === 'petite_pochette' ? PETITS_LOTS : [...PETITS_LOTS, 'potion_vie', 'coca', 'sucre', 'pearl', 'vanilla']).filter(k => ITEMS[k]), out = [];
  for (let i = 0; i < P.objets; i++) { const k = pool[(rnd() * pool.length) | 0]; add(g, k, 1); out.push(k); }
  return { argent: P.argent, objets: out };
}

// NOËL : une partie contre un habitant (au jeu choisi). Gagner : un petit lot ; contre tout le monde : la pochette et 100 $.
export function noelResultat(g, habitant, gagne, tous) {
  const E = etat(g.S, 'noel'); if (!gagne || E.gagnes.includes(habitant)) return null;
  E.gagnes.push(habitant); const lot = petitLot(g, g.rnd);
  if (!E.pochette && tous.every(h => E.gagnes.includes(h))) { E.pochette = true; donnerPochette(g); g.S.money += 100; return { lot, pochette: true }; }
  return { lot, pochette: false };
}
// HALLOWEEN : on parle à un monstre et on choisit qui est derrière. Juste : des bonbons ; les 5 trouvés : la pochette.
export function halloweenDevine(g, habitant, choix, costumes) {
  const E = etat(g.S, 'halloween'); if (E.trouves.includes(habitant)) return 'deja';
  if (E.essais.includes(habitant)) return 'grille';   // 04/12 (l'utilisateur) : un seul essai par monstre
  if (choix !== habitant) { E.essais.push(habitant); return 'faux'; }
  E.trouves.push(habitant); add(g, 'bonbons', 1);
  if (!E.pochette && Object.keys(costumes).every(h => E.trouves.includes(h))) { E.pochette = true; donnerPochette(g); return 'tous'; }
  return 'juste';
}
// PLAGE : un concours gagné = une pochette (une fois par concours et par an)
export function plageResultat(g, concours, gagne) {
  const E = etat(g.S, 'plage'); if (!gagne || E.gagnes.includes(concours)) return false;
  E.gagnes.push(concours); donnerPochette(g); return true;
}
// Décors de la fête (citrouilles, sapin, guirlandes…) à des places tirées chaque année parmi des cases libres données
export function decors(S, id, cases) {
  const rnd = hasard(graine(anneeDe(S), id + ':decor')), n = id === 'noel' ? 10 : id === 'halloween' ? 14 : 8;
  const motifs = { noel: ['🎁', '🎁', '⛄', '🕯️', '🎀'], halloween: ['🎃', '🎃', '🕸️', '🕯️', '🦇', '👻'], plage: ['🎶', '🏮', '🌴', '🎈'], fleurs: ['🌸', '🌼', '🌷'] }[id] || ['🎉'];
  if (['halloween', 'noel', 'plage', 'fleurs'].includes(id.split(':')[0])) { const L = { noel: NL_DECORS, plage: PL_DECORS, fleurs: FL_DECORS }[id.split(':')[0]] || HW_DECORS; return piocher(cases, 18, rnd).map(([x, y], i) => { const [sp, w, e] = L[i % L.length];   // 20/12 : dessins Gemini
    return { x, y, e, sprite: sp, w: w / 16, sx: .5, flotte: sp === 'hw_fantome' || sp === 'hw_chauve_souris' }; }); }
  return piocher(cases, n, rnd).map(([x, y], i) => ({ x, y, e: motifs[i % motifs.length] }));
}
// 20/12 : décors de Halloween (planche Gemini de l'utilisateur) : [image, largeur en pixels du monde, émoji de secours]
// 20/12 : décors de Noël (planche Gemini)
export const NL_DECORS = [['nl_sapin', 32, '🎄'], ['nl_cadeaux', 20, '🎁'], ['nl_bonhomme', 16, '⛄'], ['nl_bougies', 14, '🕯️'], ['nl_cadeau', 12, '🎁'], ['nl_ruban', 12, '🎀'],
  ['nl_sapin_petit', 16, '🎄'], ['nl_luge', 24, '🛷'], ['nl_couronne', 14, '🎄'], ['nl_lanterne', 12, '🏮'], ['nl_sucre_orge', 8, '🍬'], ['nl_chocolat', 20, '☕']];
// 20/12 : décors de la fête de la plage (planche Gemini)
export const PL_DECORS = [['pl_palmier', 24, '🌴'], ['pl_lanternes', 32, '🏮'], ['pl_ballons', 12, '🎈'], ['pl_torche', 8, '🔥'], ['pl_parasol', 24, '⛱️'], ['pl_guitare', 16, '🎶'],
  ['pl_transat', 16, '🪑'], ['pl_feu', 16, '🔥'], ['pl_scene', 32, '🎶'], ['pl_seau', 14, '🍋'], ['pl_chateau', 16, '🏰'], ['pl_ballon', 12, '🏐']];
// 20/12 : décors de la fête des fleurs (planche Gemini)
export const FL_DECORS = [['fl_charrette', 28, '🌸'], ['fl_tulipes', 12, '🌷'], ['fl_arche', 32, '🌸'], ['fl_marguerites', 12, '🌼'], ['fl_tonneau', 14, '🌸'], ['fl_fanions', 32, '🎏'],
  ['fl_bouquet', 12, '💐'], ['fl_arrosoir', 12, '🌷'], ['fl_semis', 16, '🌱'], ['fl_couronne', 14, '🌼'], ['fl_banc', 28, '🌸'], ['fl_panneau', 12, '🌸']];
export const HW_DECORS = [['hw_citrouille', 14, '🎃'], ['hw_citrouilles', 24, '🎃'], ['hw_toile', 16, '🕸️'], ['hw_bougies', 14, '🕯️'], ['hw_chauve_souris', 14, '🦇'], ['hw_fantome', 14, '👻'],
  ['hw_citrouille2', 14, '🎃'], ['hw_foin', 20, '🌾'], ['hw_lanterne', 12, '🏮'], ['hw_epouvantail', 16, '🧑‍🌾'], ['hw_fausse_tombe', 12, '🪦'], ['hw_chaudron', 16, '🍬']];

// ---------- Branchement au jeu ----------
import { LAYOUTS, SCENES, SOLID_TILES, tileAt } from '../world/scenes.js';
import { ROUTINES } from '../data/routines.js';
import { lonyLa } from './ecole.js';
import { MSG, fill } from '../data/messages.js';
const OU = { plage: 'à la plage', town: 'au centre-ville ce soir', ranch: 'au ranch du Maire', fleurs: 'au centre-ville, au ranch et dans la zone résidentielle' };
// Les habitants qui participent (ceux qui ont une journée : pas l'esprit, pas Golgolas) — triés : même tirage partout
// 07/12 (l'utilisateur) : les autres habitants viennent aussi ; Lony seulement une fois arrivé (après le niveau 9)
export const AUSSI_AUX_FETES = ['hailey', 'suzie', 'sara', 'myst', 'jade', 'rouky', 'lilly', 'lony'];
export const participants = (npcs, S) => [...Object.keys(ROUTINES).filter(id => id !== 'chef'), ...AUSSI_AUX_FETES.filter(id => id !== 'lony' || (S && lonyLa(S)))].sort();
// Cases libres de la zone de la fête (pour y placer habitants et décors), loin des bords
const LIBRES = new Map();
export function casesLibres(scene) {
  if (LIBRES.has(scene)) return LIBRES.get(scene);
  const L = LAYOUTS[scene] || [], out = [];
  for (let y = 2; y < L.length - 2; y++) for (let x = 2; x < (L[y] || '').length - 2; x++) { const t = tileAt(scene, x, y); if (t != null && !SOLID_TILES.includes(t) && t !== 'w' && t !== 'D') out.push([x, y]); }
  LIBRES.set(scene, out); return out;
}
// Où se tient un habitant pendant la fête (tiré chaque année) ; le Maire, lui, se tient près de l'entrée pour expliquer la règle
export function placeFete(S, id, npcs) {
  const f = feteEnCours(S); if (!f) return null;
  const P = participants(npcs, S); if (id !== 'chef' && !P.includes(id)) return null;
  if (f === 'fleurs') { if (id === 'jade') return cacheJade(S); if (MUSICIENS[id]) return { scene: 'ranch', ...MUSICIENS[id] }; }   // fête des fleurs : Jade se cache, le concert au ranch
  const Z = scenesDe(f), sc = id === 'chef' ? FETES[f].scene : Z[(P.indexOf(id) + anneeDe(S)) % Z.length], C = casesLibres(sc); if (!C.length) return null;
  const rnd = hasard(graine(anneeDe(S), f + ':places:' + sc)), places = piocher(C, P.length + 1, rnd), k = id === 'chef' ? 0 : P.indexOf(id) + 1;
  const [x, y] = places[k % places.length]; return { scene: sc, x: x + .5, y: y + .7 };
}
// ---------- Fête des fleurs (04/12) ----------
export const MUSICIENS = { harry: { x: 25.5, y: 7.4 }, rouky: { x: 27.5, y: 7.4 }, ed: { x: 29.5, y: 7.4 } };   // sur la scène du ranch (comme la fête d'accueil)
export const NB_TROUS = 100, GROS_LOT = { argent: 300, objets: { pochette_surprise: 2, potion_vie: 1 } };   // 💡
// Où Jade se cache cette année (dans l'une des trois zones ; elle dépasse un peu de sa cachette)
export function cacheJade(S) { const rnd = hasard(graine(anneeDe(S), 'fleurs:jade')), Z = scenesDe('fleurs'), sc = Z[(rnd() * Z.length) | 0], C = casesLibres(sc); const [x, y] = C[(rnd() * C.length) | 0]; return { scene: sc, x: x + .5, y: y + .7, cache: true }; }
// Les trous de la fête : une centaine, répartis dans les trois zones ; un seul cache le gros lot
export function trousFleurs(S) {
  const rnd = hasard(graine(anneeDe(S), 'fleurs:trous')), out = [], Z = scenesDe('fleurs');
  Z.forEach((sc, i) => { for (const [x, y] of piocher(casesLibres(sc), Math.round(NB_TROUS / Z.length) + (i === 0 ? NB_TROUS % Z.length : 0), rnd)) out.push({ sc, x, y }); });
  const gros = (rnd() * out.length) | 0; out.forEach((t, i) => { t.k = t.sc + ':' + t.x + ',' + t.y; t.gros = i === gros; t.petit = !t.gros && rnd() < .35; });
  return out;
}
export function creuserTrou(g, tx, ty) {
  const S = g.S; if (feteEnCours(S) !== 'fleurs' || !dansFete(S, 'fleurs')) return null;
  const t = trousFleurs(S).find(o => o.sc === S.scene && o.x === tx && o.y === ty); if (!t) return null;
  const E = etat(S, 'fleurs'); E.trous ||= []; if (E.trous.includes(t.k)) return null; E.trous.push(t.k);
  if (t.gros) { S.money += GROS_LOT.argent; for (const [id, n] of Object.entries(GROS_LOT.objets)) if (ITEMS[id]) add(g, id, n); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.fetes.trouGros); return 'gros'; }
  if (t.petit) { const id = petitLot(g, g.rnd); g.bus.emit('sfx', 'collect'); g.bus.emit('toast', fill(MSG.fetes.trouPetit, { i: (ITEMS[id] && ITEMS[id].i) || '' })); return 'petit'; }
  g.bus.emit('toast', MSG.fetes.trouRien); return 'rien';
}
export const jadeCachee = (S, id) => id === 'jade' && feteEnCours(S) === 'fleurs' && !etat(S, 'fleurs').jade;
export const aPlusieurs = S => !!(S.game && S.game.mode === 'multi');
// Ce que dit le Maire en arrivant à la fête (une fois par fête et par an)
export function regleDuMaire(g) {
  const S = g.S, f = feteEnCours(S); if (!f || !dansFete(S, f)) return null; const E = etat(S, f); if (E.regle) return null; E.regle = true;   // (crée aussi S.fetes : la rubrique d'aide des fêtes s'ouvre)
  const T = tirage(S, f, participants(g.npcs, S));
  const lignes = { noel: aPlusieurs(S) ? MSG.fetes.regleNoel : MSG.fetes.regleNoelSolo, halloween: MSG.fetes.regleHalloween, plage: MSG.fetes.reglePlage, fleurs: MSG.fetes.regleFleurs }[f] || [];
  return lignes.map(l => fill(l, { jeux: (T.jeux || []).map(j => JEUX_NOEL[j]).join(' et '), concours: (T.concours || []).map(c => CONCOURS[c]).join(' et ') }));
}
// Parler à quelqu'un pendant une fête. Renvoie vrai si la fête a pris la main sur la discussion.
export function fetesTalk(g, id, n, say) {
  const S = g.S, f = feteEnCours(S); if (!f || !scenesDe(f).includes(n.scene)) return false;
  const P = participants(g.npcs, S), T = tirage(S, f, P), E = etat(S, f);
  if (f === 'noel' && P.includes(id) && aPlusieurs(S)) {   // 24/12 (l'utilisateur) : en solo, pas de défis contre les habitants
    if (E.gagnes.includes(id)) { say([MSG.fetes.noelDejaBattu]); return true; }
    say([MSG.fetes.noelDefi], { choices: [...T.jeux.map(j => JEUX_NOEL[j]), 'Plus tard.'], onChoose: i => { const jeu = T.jeux[i]; if (!jeu) return;
      g.bus.emit('minijeu', { jeu, titre: JEUX_NOEL[jeu], contre: n.name, onFin: gagne => { const r = noelResultat(g, id, gagne, P); if (r) { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', r.pochette ? MSG.fetes.noelTous : MSG.fetes.noelGagne); g.bus.emit('inv'); } } }); } });
    return true;
  }
  if (f === 'fleurs' && id === 'jade' && !E.jade) { E.jade = true; donnerPochette(g); g.bus.emit('sfx', 'levelup'); say(MSG.fetes.jadeTrouvee); g.bus.emit('inv'); return true; }
  if (f === 'halloween' && T.costumes[id]) {
    const m = MONSTRES[T.costumes[id]];
    if (E.trouves.includes(id)) { say([MSG.fetes.hDeja], { name: m }); return true; }
    if (E.essais.includes(id)) { say([MSG.fetes.hGrille], { name: m }); return true; }
    const noms = P.map(h => (g.npcs[h] && g.npcs[h].name) || h);
    say([fill(MSG.fetes.hMonstre, { monstre: m })], { name: m, choices: noms, onChoose: i => { const r = halloweenDevine(g, id, P[i], T.costumes);
      if (r === 'grille') return; if (r === 'faux') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.fetes.hFaux, { nom: noms[i] })); }
      else if (r !== 'deja') { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.fetes.hJuste, { nom: n.name })); if (r === 'tous') g.bus.emit('toast', MSG.fetes.hTous); g.bus.emit('inv'); } } });
    return true;
  }
  if (f === 'plage' && id === 'chef') {
    const reste = T.concours.filter(c => !E.gagnes.includes(c)); if (!reste.length) { say([MSG.fetes.plageDeja]); return true; }
    say([MSG.fetes.plageQuel], { choices: [...reste.map(c => CONCOURS[c]), 'Plus tard.'], onChoose: i => { const c = reste[i]; if (!c) return;
      g.bus.emit('minijeu', { jeu: c, titre: CONCOURS[c], contre: 'les autres concurrents', onFin: gagne => { if (plageResultat(g, c, gagne)) { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.fetes.plageGagne); g.bus.emit('inv'); } } }); } });
    return true;
  }
  return false;
}
// Costume d'un habitant ce soir (Halloween), pour l'affichage
export function costumeDe(S, id, npcs) { if (feteEnCours(S) !== 'halloween') return null; const c = tirage(S, 'halloween', participants(npcs, S)).costumes[id]; return c ? MONSTRES[c] : null; }
// Décors de la fête en cours dans cette zone (sapin de Noël au centre du ranch, le reste tiré parmi les cases libres)
export function decorsIci(S) {
  const f = feteEnCours(S); if (!f || !dansFete(S, f)) return [];
  const D = decors(S, f + (S.scene === FETES[f].scene ? '' : ':' + S.scene), casesLibres(S.scene));
  if (f === 'fleurs') { const E = etat(S, 'fleurs'), faits = new Set(E.trous || []); for (const t of trousFleurs(S)) if (t.sc === S.scene && !faits.has(t.k)) D.push({ x: t.x, y: t.y, e: '🕳️', petit: true }); } if (f === 'noel') { const C = casesLibres('ranch'), m = C[(C.length / 2) | 0]; if (m) D.unshift({ x: m[0], y: m[1], e: '🎄', grand: true }); }
  return D;
}
export const annonceFete = S => { const id = feteDuJour(S); if (!id) return null; const F = FETES[id]; return fill(MSG.fetes.annonce, { i: F.i, n: F.n, ou: OU[id] || OU[F.scene] || '' }); };
