// 18/11 (demande de l'utilisateur) : le lendemain du jour où l'on trouve la pelle, un courrier arrive dans la boîte aux lettres
// de la ferme, avec en pièce jointe des graines de blé. Le lire lance la quête principale « Le premier champ » et son tuto.
// La boîte sert aussi à la lettre de Golgolas (lot 13). Logique pure.
import { add } from './inventory.js';
import { ALCHEMY_LEVEL, LUNA_MAIL } from './alchemy.js';
import { ZOO_MAIL } from './zoo.js';
import { readLetter, golgo } from './golgolas.js';
import { bigRock, readRockLetter } from './bigrock.js';

export const SEED_GIFT = 20;   // 💡 graines de blé jointes au courrier
export const SEED_MAIL = [
  "« Bonjour, et bienvenue sur ta ferme ! Il paraît que tu t'y plais : il est temps d'apprendre à cultiver.",
  "Je t'envoie de quoi commencer : des graines de blé. Le blé pousse en un jour, c'est parfait pour débuter.",
  "Bêche quelques carrés de terre, sème, et reviens le lendemain avec ta faucille. Bonne récolte ! — L'étal du marché »"
];
export const TUTO = [
  "📖 Tuto — ton premier champ :",
  "1. Prends la pelle 🪏 et touche l'herbe de ta ferme : chaque toucher bêche un carré (1 ⚡). Glisse pour en faire plusieurs.",
  "2. Ouvre le sac 🎒 et choisis les graines de blé 🌱, puis glisse le doigt sur tes carrés : tout se plante d'un coup.",
  "3. Le blé pousse en 1 jour. Le lendemain, prends la faucille et touche un épi mûr : tout le champ est récolté, sans bouger.",
  "4. Tu peux vendre la paille 🟫 à l'étal."
];
// 25/11 (demande de l'utilisateur) : ce que débloque chaque niveau arrive par COURRIER (docs/… NIVEAUX) :
// niveau 2 → patron de la tisane · 3 → graines et quête « Le premier champ » · 4 → invitation de Rouky (pêche)
// · 5 → lettre de Jojo (monstres vus par Franck : épée et clé de la caverne).
export const TISANE_LEVEL = 2;
export const SEED_LEVEL = 3, ROUKY_LEVEL = 4, MONSTRES_LEVEL = 5, FORGE_LEVEL = 7;
export const FORGE_MAIL = [
  "« Salut ! C'est Igor, le forgeron.",
  "Tu commences à avoir de la poigne : passe à ma forge, au centre-ville. Je vais t'apprendre à fabriquer ton propre équipement. — Igor »"
];
export const ROUKY_MAIL = [
  "« Bien le bonjour. C'est Rouky, le vieux pêcheur de la cabane, au sud du centre-ville.",
  "On m'a dit que tu te débrouillais bien. Passe me voir : j'ai une vieille canne à pêche qui s'ennuie… et un chien qui a une idée en tête. — Rouky »"
];
export const MONSTRES_MAIL = [
  "« Bonjour. Ici Jojo, shérif de Farmwest.",
  "Franck, le coursier de nuit, dit avoir vu des monstres rôder le soir, du côté de la vieille grille de la caverne.",
  "Passe me voir à mon bureau, au sud-ouest du centre-ville. J'ai besoin de quelqu'un de courageux. — Jojo »"
];
export const TISANE_MAIL = [
  "« Bonjour ! Le magasin général a reçu un nouveau patron : la tisane fleurie.",
  "Deux baies, deux pâquerettes, et une tasse qui réchauffe le cœur et le corps. Passe nous voir ! — Le magasin général »"
];
export const BOTTES_MAIL = [
  "« Bonjour ! Ici le Maire.",
  "Toute la ville parle de toi : tu es partout à la fois ! Pour t'aider, je t'offre mes vieilles bottes de course, ressemelées à neuf.",
  "Tu verras : avec elles, tu iras bien plus vite. — Le Maire »"
];
const M = S => (S.mail ||= {});
export const seedMail = S => S.mail || {};
export const hasUnread = S => !!(seedMail(S).zoo && !seedMail(S).zooRead) || !!(seedMail(S).bottes && !seedMail(S).bottesRead) || !!(seedMail(S).luna && !seedMail(S).lunaRead) || !!(seedMail(S).seeds && !seedMail(S).seedsRead) || !!(seedMail(S).tisane && !seedMail(S).tisaneRead) || !!(seedMail(S).rouky && !seedMail(S).roukyRead) || !!(seedMail(S).monstres && !seedMail(S).monstresRead) || !!(seedMail(S).forge && !seedMail(S).forgeRead) || !!(golgo(S).letter && !golgo(S).read) || !!(bigRock(S).letter && !bigRock(S).read);

// Au lever du jour : si l'on avait la pelle la veille, le courrier arrive.
// Le courrier de la tisane arrive dès qu'on atteint le niveau 3 (main.js, sur l'événement levelUp).
// Courriers des niveaux (appelé au passage de niveau, au chargement d'une partie et chaque matin).
export function levelMails(g, lvl) {
  const m = M(g.S); let n = 0;
  for (const [k, L] of [['tisane', TISANE_LEVEL], ['seeds', SEED_LEVEL], ['rouky', ROUKY_LEVEL], ['monstres', MONSTRES_LEVEL], ['forge', FORGE_LEVEL], ['luna', ALCHEMY_LEVEL], ['bottes', 11], ['zoo', 12]]) if (lvl >= L && !m[k]) { m[k] = true; n++; }
  if (n) g.bus.emit('toast', '📬 Du courrier t’attend dans la boîte aux lettres de la ferme !');
  return n;
}
export const tisaneMail = levelMails;   // (ancien nom)
export function mailNewDay(g, lvl = 0) { return levelMails(g, lvl); }
// Toucher la boîte : d'abord le courrier des graines s'il n'est pas lu, sinon la lettre de Golgolas.
export function openMailbox(g) {
  const S = g.S, m = M(S);
  if (m.seeds && !m.seedsRead) {
    m.seedsRead = true;
    add(g, 'wheat_seed', SEED_GIFT);
    g.bus.emit('say', { name: 'Courrier', color: '#e6c34a', lines: [...SEED_MAIL, `📎 Pièce jointe : ${SEED_GIFT} graines de blé 🌱`, ...TUTO] });
    g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', '📜 Nouvelle quête principale : Le premier champ'); g.bus.emit('inv');
    return 'seeds';
  }
  if (m.tisane && !m.tisaneRead) { m.tisaneRead = true; g.bus.emit('say', { name: 'Courrier', color: '#e6c34a', lines: TISANE_MAIL }); g.bus.emit('sfx', 'ui'); return 'tisane'; }
  if (m.rouky && !m.roukyRead) { m.roukyRead = true; g.bus.emit('say', { name: 'Lettre de Rouky', color: '#7aa6c8', lines: ROUKY_MAIL }); g.bus.emit('sfx', 'ui'); return 'rouky'; }
  if (m.forge && !m.forgeRead && !(m.monstres && !m.monstresRead)) { m.forgeRead = true; g.bus.emit('say', { name: 'Lettre d’Igor', color: '#e0884a', lines: FORGE_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', '📜 Nouvelle quête principale : La forge d’Igor'); return 'forge'; }
  if (m.monstres && !m.monstresRead) { m.monstresRead = true; g.bus.emit('say', { name: 'Lettre du shérif', color: '#d8b04a', lines: MONSTRES_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', '📜 Nouvelle quête principale : Des monstres à la caverne'); return 'monstres'; }
  if (m.zoo && !m.zooRead) { m.zooRead = true; g.bus.emit('say', { name: 'Lettre du Maire', color: '#e6c34a', lines: ZOO_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', '🦁 Le zoo est ouvert, au sud du musée !'); return 'zoo'; }   // niveau 12
  if (m.bottes && !m.bottesRead) { m.bottesRead = true; g.bus.emit('say', { name: 'Lettre du Maire', color: '#e6c34a', lines: BOTTES_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', '👢 Tu marches 15 % plus vite !'); return 'bottes'; }   // niveau 11
  if (m.luna && !m.lunaRead) { m.lunaRead = true; g.bus.emit('say', { name: 'Lettre de Luna', color: '#c9a0ff', lines: LUNA_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', '📜 Nouvelle quête : L’alchimie de Luna'); return 'luna'; }   // niveau 9
  const G = golgo(S), B = bigRock(S);   // lot 29 : d'abord le courrier pas encore lu
  if (B.letter && !B.read && !(G.letter && !G.read)) return readRockLetter(g);
  if (!G.letter && B.letter) return readRockLetter(g);
  return readLetter(g);
}
