// 27/11 (lot 11 du patch 0.3.0, [2][3]) : Farm Ball — les personnages. On choisit un habitant qu'on connaît déjà ;
// chacun a un rôle, une attaque et un super (rôles validés par l'utilisateur le 27/11, valeurs 💡). Inspiration :
// Brawl Stars et World of Warcraft pour les idées de pouvoirs (aucun nom ni dessin repris). Logique pure.
// Attaques : shot (tir), melee (coup en arc), lob (fiole qui éclate). Supers : voir brawl.js (doSuper).
export const CHARS = {
  toi: { n: 'Toi', npc: null, role: 'Tireur', hp: 160, sp: 3.3, atk: { k: 'shot', dmg: 30, range: 5, speed: 10, cd: .55 }, sup: { k: 'spread', n: 5, dmg: 30 },
    d: 'Tir simple · Super : 5 tirs en éventail' },
  igor: { n: 'Igor', npc: 'igor', role: 'Tank', hp: 260, sp: 2.9, atk: { k: 'melee', dmg: 46, range: 1.5, arc: 1.1, cd: .7 }, sup: { k: 'charge', dmg: 50, stun: 1 },
    d: 'Coup de marteau en arc · Super : charge qui renverse' },
  harry: { n: 'Harry', npc: 'harry', role: 'Tank', hp: 250, sp: 3.0, atk: { k: 'melee', dmg: 36, range: 1.3, arc: .7, cd: .6, push: 1.4 }, sup: { k: 'shield', t: 3 },
    d: 'Coup d’épaule qui repousse · Super : bouclier pour l’équipe (3 s)' },
  hailey: { n: 'Hailey', npc: 'hailey', role: 'Soigneuse', hp: 150, sp: 3.2, atk: { k: 'shot', dmg: 18, heal: 26, range: 6, speed: 9, cd: .6 }, sup: { k: 'healzone', r: 2.5, t: 4, hps: 30 },
    d: 'Tir qui blesse et soigne les alliés · Super : zone de soin' },
  luna: { n: 'Luna', npc: 'luna', role: 'Soigneuse / contrôle', hp: 150, sp: 3.2, atk: { k: 'lob', dmg: 30, heal: 15, range: 4.5, r: 1.1, cd: .8 }, sup: { k: 'slowcloud', r: 2.5, t: 4, range: 4 },
    d: 'Fiole qui éclate (soigne un peu les alliés) · Super : nuage qui ralentit' },
  cuistot: { n: 'Remy', npc: 'cuistot', role: 'Corps à corps', hp: 190, sp: 3.5, atk: { k: 'melee', dmg: 22, range: 1.3, arc: .9, cd: .3 }, sup: { k: 'whirl', t: 2, dps: 45, r: 1.7 },
    d: 'Louche rapide · Super : tourbillon' },
  jade: { n: 'Jade', npc: 'jade', role: 'Corps à corps', hp: 180, sp: 3.6, atk: { k: 'melee', dmg: 20, hits: 2, range: 1.3, arc: .8, cd: .55 }, sup: { k: 'leap', dmg: 60, range: 6 },
    d: 'Double coup · Super : bond sur la cible la plus proche' },
  myst: { n: 'Myst', npc: 'myst', role: 'Contrôle', hp: 160, sp: 3.2, atk: { k: 'shot', dmg: 34, range: 6, speed: 5, cd: .8, r: .3 }, sup: { k: 'trap', range: 4, root: 2, dmg: 20, t: 8 },
    d: 'Orbe lent · Super : piège qui immobilise 2 s' },
  ed: { n: 'Ed', npc: 'ed', role: 'Contrôle', hp: 170, sp: 3.2, atk: { k: 'shot', dmg: 22, range: 5, speed: 10, cd: .6, push: 1.5 }, sup: { k: 'wall', len: 3, t: 4 },
    d: 'Tir qui repousse · Super : mur temporaire' },
  suzie: { n: 'Suzie', npc: 'suzie', role: 'Tireuse', hp: 140, sp: 3.2, atk: { k: 'shot', dmg: 32, range: 8, speed: 13, cd: .75 }, sup: { k: 'pierce', dmg: 60, range: 9 },
    d: 'Tir de loin · Super : tir perçant' },
  chef: { n: 'Manu', npc: 'chef', role: 'Tireur', hp: 150, sp: 3.2, atk: { k: 'shot', dmg: 14, n: 3, gap: .09, range: 5.5, speed: 11, cd: .7 }, sup: { k: 'rain', range: 5, r: 2, dmg: 70, delay: .7 },
    d: 'Rafale de 3 · Super : pluie de tirs sur une zone' }
};
export const CHAR_IDS = Object.keys(CHARS);
// Habitants « connus » : on leur a déjà parlé (fiche des liens). « Toi » est toujours là.
export const knownChars = S => CHAR_IDS.filter(id => id === 'toi' || !!(S && S.social && S.social[CHARS[id].npc] && (S.social[CHARS[id].npc].talks > 0 || S.social[CHARS[id].npc].talked)));
// 27/11 (nuit) : caractéristiques pour la fiche du choix (0 → 1, comparées au meilleur de chaque colonne).
const dps = C => C.atk.dmg * (C.atk.hits || C.atk.n || 1) / C.atk.cd;
export function charStats(id) {
  const all = Object.values(CHARS), C = CHARS[id]; if (!C) return null;
  const mx = f => Math.max(...all.map(f));
  return { vie: C.hp / mx(c => c.hp), vitesse: C.sp / mx(c => c.sp), degats: dps(C) / mx(dps), portee: C.atk.range / mx(c => c.atk.range), hp: C.hp };
}
export const SUP_GAIN = 0.25;   // 💡 jauge pleine après 4 touches
