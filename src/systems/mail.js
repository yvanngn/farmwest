import { ITEMS } from '../data/items.js';
import { MAGIE_LEVEL, MERLIN_MAIL } from '../data/magie.js';
// 18/11 (demande de l'utilisateur) : le lendemain du jour où l'on trouve la pelle, un courrier arrive dans la boîte aux lettres
// de la ferme, avec en pièce jointe des graines de blé. Le lire lance la quête principale « Le premier champ » et son tuto.
// La boîte sert aussi à la lettre de Golgolas (lot 13). Logique pure.
import { add } from './inventory.js';
import { ALCHEMY_LEVEL, LUNA_MAIL } from './alchemy.js';
import { ZOO_MAIL } from './zoo.js';
import { readLetter, golgo } from './golgolas.js';
import { bigRock, readRockLetter } from './bigrock.js';
import { week1Unread, readWeek1, debut2 } from './week1.js';
import { debutUnread, readDebut } from './debut.js';   // 18/12 : début au rythme du joueur
import { MSG, fill } from '../data/messages.js';
import { ETAL_TEXTS } from '../data/etaltexts.js';   // 05/12 : courrier du panneau des demandes   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const SEED_GIFT = 20;   // 💡 graines de blé jointes au courrier
export const SEED_MAIL = [
  "« Bonjour, et bienvenue sur ta ferme ! Il paraît que tu t'y plais : il est temps d'apprendre à cultiver.",
  "Je t'envoie de quoi commencer : des graines de blé. Le blé pousse en un jour, c'est parfait pour débuter.",
  "Bêche quelques carrés de terre, sème, et reviens le lendemain avec ta faucille. Bonne récolte ! — L'étal du marché »"
];
export const TUTO = [
  "📖 Tuto — ton premier champ :",
  "1. Avec la pelle 🪏, active le mode labour 🟫 puis glisse le doigt sur l'herbe de ta ferme : chaque carré bêché coûte 1 ⚡.",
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
// 27/11 (soir, choix de l'utilisateur) : les niveaux 2, 3 et 4 offrent un objet (lettre du Maire, objet en pièce jointe) et
// ouvrent de nouveaux meubles à l'établi (recettes : data/furniture_data.js). Textes 🆕, cadeaux 💡.
export const LEVEL_GIFTS = {
  2: { items: { corn_seed: 10 }, lines: ['« Niveau 2 ! Bravo, tu prends tes marques.', 'Voici des graines de maïs pour ton potager. Et regarde ton établi : tu sais maintenant fabriquer une table et des chaises. — Manu »'] },
  3: { items: { wood: 30 }, lines: ['« Niveau 3 ! La ville entière est fière de toi.', 'Je t’envoie du bois. Ton établi sait maintenant faire une armoire, une étagère et un tapis de paille : à toi de décorer ! — Manu »'] },
  4: { items: { lanterne: 1 }, lines: ['« Niveau 4 ! Une vraie fermière, un vrai fermier de Farmwest.', 'Voici une lanterne pour égayer tes soirées. Tu peux aussi fabriquer une cheminée, pour l’hiver. — Manu »'] },
  5: { items: {}, maxE: 120, lines: ['« Niveau 5 ! Tu travailles si dur que tout Farmwest en parle.', 'Remy t’a préparé un fortifiant de sa recette : tu te sentiras plus endurant(e) à partir d’aujourd’hui. — Manu »'] },   // 04/12 (décision de l'utilisateur) : énergie max 100 → 120
  6: { items: { chariot_fer: 1, chariot_toile: 1, chariot_clous: 1 }, lines: ['« Niveau 6 ! Harry a démonté un vieux chariot cassé, au bord de la route.', 'Il t’offre les pièces : ouvre ton sac, tu pourras l’agrandir. Et garde l’œil ouvert, il en traîne parfois d’autres ! — Manu »'] },   // 17/12 : remplace le patron du sac en toile (doublon)
};
const M = S => (S.mail ||= {});
export const seedMail = S => S.mail || {};
export const hasUnread = S => !!(seedMail(S).merlin && !seedMail(S).merlinRead) || !!(seedMail(S).demandes && !seedMail(S).demandesRead) || week1Unread(S) || debutUnread(S) || Object.keys(LEVEL_GIFTS).some(L => seedMail(S)['cadeau' + L] && !seedMail(S)['cadeau' + L + 'Read']) || !!(seedMail(S).zoo && !seedMail(S).zooRead) || !!(seedMail(S).bottes && !seedMail(S).bottesRead) || !!(seedMail(S).luna && !seedMail(S).lunaRead) || !!(seedMail(S).seeds && !seedMail(S).seedsRead) || !!(seedMail(S).tisane && !seedMail(S).tisaneRead) || !!(seedMail(S).rouky && !seedMail(S).roukyRead) || !!(seedMail(S).monstres && !seedMail(S).monstresRead) || !!(seedMail(S).forge && !seedMail(S).forgeRead) || !!(golgo(S).letter && !golgo(S).read) || !!(bigRock(S).letter && !bigRock(S).read);

// Au lever du jour : si l'on avait la pelle la veille, le courrier arrive.
// Le courrier de la tisane arrive dès qu'on atteint le niveau 3 (main.js, sur l'événement levelUp).
// Courriers des niveaux (appelé au passage de niveau, au chargement d'une partie et chaque matin).
export function levelMails(g, lvl) {
  const m = M(g.S); let n = 0; const rythme = debut2(g.S);   // 18/12 : graines et lettre de Rouky suivent les progrès (debut.js)
  for (const [k, L] of [['tisane', TISANE_LEVEL], ...(rythme ? [] : [['seeds', SEED_LEVEL], ['rouky', ROUKY_LEVEL]]), ['monstres', MONSTRES_LEVEL], ['forge', FORGE_LEVEL], ['luna', ALCHEMY_LEVEL], ['bottes', 11], ['zoo', 12], ['merlin', MAGIE_LEVEL]]) if (lvl >= L && !m[k]) { m[k] = true; n++; }
  for (const L of Object.keys(LEVEL_GIFTS)) if (lvl >= +L && !m['cadeau' + L]) { m['cadeau' + L] = true; n++; }   // 27/11 (soir)
  const S = g.S, jour = ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
  if (jour >= 2 && !m.demandes && !(S.etal && S.etal.demOn)) { m.demandes = true; n++; }   // 05/12 : 2e jour sans avoir lu le panneau des demandes
  if (n) g.bus.emit('toast', MSG.mail.courrierAttendDans);
  return n;
}
export const tisaneMail = levelMails;   // (ancien nom)
export function mailNewDay(g, lvl = 0) { return levelMails(g, lvl); }
// Toucher la boîte : d'abord le courrier des graines s'il n'est pas lu, sinon la lettre de Golgolas.
export function openMailbox(g) {
  const S = g.S, m = M(S);
  if (m.demandes && !m.demandesRead) { m.demandesRead = true; g.bus.emit('say', { name: ETAL_TEXTS.courrierDemandesTitre, color: '#7cc8c0', lines: ETAL_TEXTS.courrierDemandes }); g.bus.emit('sfx', 'ui'); return 'demandes'; }   // 05/12
  if (week1Unread(S)) { readWeek1(g); return 'semaine'; }
  { const k = readDebut(g); if (k) return k; }   // 18/12 : faucille, coup de pouce de Hailey, Remy
  // 27/11 (soir) : la lettre du Maire du jour (semaine 1)
  if (m.seeds && !m.seedsRead) {
    m.seedsRead = true;
    add(g, 'wheat_seed', SEED_GIFT);
    g.bus.emit('say', { name: 'Courrier', color: '#e6c34a', lines: [...SEED_MAIL, `📎 Pièce jointe : ${SEED_GIFT} graines de blé 🌱`, ...TUTO] });
    g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.nouvelleQuetePrincipale); g.bus.emit('inv');
    return 'seeds';
  }
  if (m.tisane && !m.tisaneRead) { m.tisaneRead = true; g.bus.emit('say', { name: 'Courrier', color: '#e6c34a', lines: TISANE_MAIL }); g.bus.emit('sfx', 'ui'); return 'tisane'; }
  if (m.merlin && !m.merlinRead) { m.merlinRead = true; g.bus.emit('say', { name: 'Lettre de Merlin', color: '#8a6aaa', lines: MERLIN_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.nouvelleQuetePrincipale); return 'merlin'; }   // 14/12
  if (m.rouky && !m.roukyRead) { m.roukyRead = true; g.bus.emit('say', { name: 'Lettre de Rouky', color: '#7aa6c8', lines: ROUKY_MAIL }); g.bus.emit('sfx', 'ui'); return 'rouky'; }
  if (m.forge && !m.forgeRead && !(m.monstres && !m.monstresRead)) { m.forgeRead = true; g.bus.emit('say', { name: 'Lettre d’Igor', color: '#e0884a', lines: FORGE_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.nouvelleQuetePrincipale2); return 'forge'; }
  if (m.monstres && !m.monstresRead) { m.monstresRead = true; g.bus.emit('say', { name: 'Lettre du shérif', color: '#d8b04a', lines: MONSTRES_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.nouvelleQuetePrincipale3); return 'monstres'; }
  if (m.zoo && !m.zooRead) { m.zooRead = true; g.bus.emit('say', { name: 'Lettre du Maire', color: '#e6c34a', lines: ZOO_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.zooEstOuvert); return 'zoo'; }   // niveau 12
  if (m.bottes && !m.bottesRead) { m.bottesRead = true; g.bus.emit('say', { name: 'Lettre du Maire', color: '#e6c34a', lines: BOTTES_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.marchesPlusVite); return 'bottes'; }   // niveau 11
  if (m.luna && !m.lunaRead) { m.lunaRead = true; g.bus.emit('say', { name: 'Lettre de Luna', color: '#c9a0ff', lines: LUNA_MAIL }); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MSG.mail.nouvelleQueteAlchimie); return 'luna'; }   // niveau 9
  for (const L of Object.keys(LEVEL_GIFTS)) if (m['cadeau' + L] && !m['cadeau' + L + 'Read']) { m['cadeau' + L + 'Read'] = true; const G = LEVEL_GIFTS[L];   // 27/11 (soir) : cadeau du niveau
    for (const [k, q] of Object.entries(G.items)) add(g, k, q);
    if (G.maxE && (S.maxE || 100) < G.maxE) { S.energy = Math.min(G.maxE, (S.energy || 0) + G.maxE - (S.maxE || 100)); S.maxE = G.maxE; g.bus.emit('toast', fill(MSG.mail.energieMax, { maxE: G.maxE })); }   // 04/12 : niveau 5
    const pj = Object.entries(G.items).map(([k, q]) => q + ' × ' + (ITEMS[k] ? ITEMS[k].n : k)).join(', ');
    g.bus.emit('say', { name: 'Lettre du Maire', color: '#e6c34a', lines: pj ? [...G.lines, '📎 Pièce jointe : ' + pj] : G.lines }); g.bus.emit('sfx', 'levelup'); g.bus.emit('inv'); return 'cadeau'; }   const G = golgo(S), B = bigRock(S);   // lot 29 : d'abord le courrier pas encore lu
  if (B.letter && !B.read && !(G.letter && !G.read)) return readRockLetter(g);
  if (!G.letter && B.letter) return readRockLetter(g);
  return readLetter(g);
}
