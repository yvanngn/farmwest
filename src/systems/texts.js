import * as MG from '../data/magie.js';
import { PRESENTATIONS, JOURS, DEJA_PARLE, ATTENTE } from '../data/jours.js';
import { PERSO_TEXTS } from '../data/persotexts.js';   // 05/12
import { IGOR_VISIT } from '../data/igorvisit.js';
import { DEBUT_TXT, PERDUS } from '../data/debut.js';   // 18/12
import { CLAVIER_TXT } from '../data/clavier.js';
import { OUTILS_TXT } from '../data/outils.js';
import { NETCLOCK_TXT } from '../data/netclock.js';
import { BAT_FERMES } from '../data/batiments.js';
// 27/11 (soir, demande de l'utilisateur) : tous les textes du jeu modifiables depuis le jeu (mode god), enregistrés en base et
// appliqués en direct chez tous les joueurs (plus besoin de pousser une version pour changer une réplique).
// Le registre liste chaque texte (une phrase ou une liste de phrases) avec une clé stable (chemin dans les données) ; une
// modification = { clé : valeur } ; on la recopie dans les données vivantes (en place, les autres modules les lisent).
// Logique pure : pas de DOM, pas de réseau (main.js branche le serveur).
import { GEMME_TXT } from '../data/gemmes.js';   // 22/12
import { TRAIN_TXT } from '../data/train.js';   // 22/12
import { LETTRES as LETTRES_GOLDEN, GOLDEN_TXT } from '../data/golden.js';   // 22/12
import { FOUILLE_TXT } from '../data/fossiles.js';   // 22/12
import { PISTE_TXT, ANIMAUX as ANIMAUX_PISTE } from '../data/pistage.js';   // 22/12
import * as N from '../data/npcs.js';
import { BIOS } from '../data/bios.js';
import { WISHES } from './wishes.js';
import { TROLL_LINES } from './gforet.js';
import { BYNOU_LINES } from './bynou.js';
import { VETO_LINES } from './veto.js';
import { EXAMINE } from '../data/examine.js';
import { QUESTS } from './quests.js';
import { REMY_ETAPES, REMY_TXT } from '../data/remy.js';
import { LUNA_ETAPES, FRANCK_ETAPES, LF_TXT } from '../data/lunafranck.js';
import { HAILEY_ETAPES, HAILEY_TXT } from '../data/hailey.js';
import { COMBAT_TXT, SPECIAUX } from '../data/combats.js';   // 24/12
import { JOJO_ETAPES, JOJO_TXT } from '../data/jojo.js';
import { HARRY_ETAPES, HARRY_TXT } from '../data/harry.js';
import { SARA_ETAPES, SARA_TXT } from '../data/sara.js';
import { AGENDA_TXT, DEFIS, DEFI_TXT } from '../data/agenda.js';
import { GUIDE_TXT } from '../data/guide.js';
import { MANU_ETAPES, MANU_TXT } from '../data/manu.js';
import { MYST_ETAPES, MYST_TXT, FLASH_TXT } from '../data/myst.js';
import { SIMPLET_ETAPES, SIMPLET_TXT } from '../data/simplet.js';
import { ED2_ETAPES, ED2_TXT } from '../data/ed2.js';
import { SUZIE_ETAPES, JADE_ETAPES, SUZIE_INDICES, FAMILLE_TXT } from '../data/famille.js';
import { IGOR_ETAPES, IGOR_TXT } from '../data/igor.js';
import { ED_ETAPES, ED_TXT } from '../data/ed.js';
import { FIL, JOURNAL, JOURNAL_TXT, TRACES, LETTRE } from '../data/fil.js';
import { OFFRES, OFFRE_TXT } from '../data/offres.js';
import { GAZETTE, GAZETTE_LINES } from '../data/gazette.js';
import { HORS_LA_LOI, PRIMES_TXT } from '../data/horslaloi.js';
import { CHEMIN, CAVERNE_TXT } from '../data/caverne.js';
import { RIV_TXT } from '../data/riviere.js';
import { COUPS, COUPS_TXT, COUP_LIEUX } from '../data/coupsdemain.js';
import * as MAIL from './mail.js';
import { JOJO_KEY } from './wild.js';
import { IGOR_FORGE, IGOR_FOUR } from './forge.js';
import { LETTER } from './golgolas.js';
import { WEEK1 } from './week1.js';
import { HEART_SCENES } from '../data/heartscenes.js';
import { TIPS } from '../data/tips.js';
import { AIDE } from '../data/aide.js';
import { NIGHT_TIP } from './camp.js';
import { ARC_PICK } from '../data/arcadetexts.js';
import { CHARS } from './brawlchars.js';
import { TRADE_TEXTS } from '../data/tradetexts.js';
import { BIRTHDAY } from '../data/tastes.js';
import { ETAL_TEXTS } from '../data/etaltexts.js';
import { COLLECTION_TEXTS } from '../data/collectiontexts.js';
import { MAIRIE_TEXTS } from '../data/mairietexts.js';
import { VALIDES } from '../data/valides.js';
import { MSG } from '../data/messages.js';   // 04/12 : messages à l'écran sortis du code (un groupe par système)
import { textHash } from '../core/hash.js';

// Ce qui n'est pas du texte (apparence, lieux, horaires…)
const SKIP = new Set(['look', 'color', 'voice', 'id', 'home', 'scene', 'inside', 'day', 'outScene', 'walks', 'route', 'worker', 'sched', 'at', 'x', 'y', 'h', 'pts', 'every', 'from', 'to', 'de', 'open', 'craft', 'away0']);
const NAMEISH = new Set(['name', 'title', 'n', 't', 'q', 'r']);
const isText = (k, v) => typeof v === 'string' && v.trim() !== '' && (NAMEISH.has(k) || (/\s/.test(v) && /[a-zà-ÿ]/i.test(v)));
export const PERSOS = Object.values(N).filter(o => o && typeof o === 'object' && !Array.isArray(o) && o.id && o.name && o.look);
const COUP_TEXTES = Object.fromEntries(COUPS.map(c => [c.id, c]));   // 17/12 : clés stables (chef1…)
const AUTRES = {
  'Personnalisation avancée': { PERSO_TEXTS },
  'Magie de Merlin (14/12)': { MERLIN_MAIL: MG.MERLIN_MAIL, MERLIN_QUETE: MG.MERLIN_QUETE, MERLIN_ATTENTE: MG.MERLIN_ATTENTE, MERLIN_POTION: MG.MERLIN_POTION, MERLIN_APRES: MG.MERLIN_APRES, MAGIE_TEXTES: MG.MAGIE_TEXTES, SORTS: MG.SORTS },   // 14/12   // 05/12   // textes hors des habitants : groupe → racine
  ...Object.fromEntries(Object.entries(MSG).map(([sys, o]) => ['Messages : ' + sys, { ['MSG_' + sys]: o }])),   // 04/12 (demande de l'utilisateur)
  'Fontaine': { WISHES }, 'Bâtiments fermés': { BAT_FERMES }, 'Heure partagée (multi)': { NETCLOCK_TXT }, 'Outils (sac et tuto)': { OUTILS_TXT }, 'Clavier (téléphone)': { CLAVIER_TXT }, 'Visite d’Igor (marteau)': { IGOR_VISIT }, 'Début au rythme du joueur': { DEBUT_TXT }, 'Objets perdus (chariots)': { PERDUS }, 'Troll des bois': { TROLL_LINES }, 'Bynou': { BYNOU_LINES }, 'Cabinet de Myst': { VETO_LINES },
  'Intro (train et Maire)': { INTRO_LINES: N.INTRO_LINES, INTRO_MYST: N.INTRO_MYST }, 'Fête d’accueil': { FETE: N.FETE }, 'Rêves': { DREAMS: N.DREAMS },
  'Histoire de Remy (18/12)': { REMY_ETAPES, REMY_TXT },
  'Histoires de Luna et Franck (19/12)': { LUNA_ETAPES, FRANCK_ETAPES, LF_TXT },
  'Combats (24/12)': { COMBAT_TXT, SPECIAUX }, 'Histoire de Jojo (24/12)': { JOJO_ETAPES, JOJO_TXT }, 'Histoire de Harry (25/12)': { HARRY_ETAPES, HARRY_TXT }, 'Histoire de Sara (25/12)': { SARA_ETAPES, SARA_TXT }, 'Carnet du jour et défis (25/12)': { AGENDA_TXT, DEFIS, DEFI_TXT, GUIDE_TXT }, 'Histoire de Hailey (19/12)': { HAILEY_ETAPES, HAILEY_TXT }, 'Histoire de Manu (19/12)': { MANU_ETAPES, MANU_TXT }, 'Histoire de Myst (20/12)': { MYST_ETAPES, MYST_TXT, FLASH_TXT }, 'Histoire de Simplet (20/12)': { SIMPLET_ETAPES, SIMPLET_TXT }, 'Histoire d’Ed, chasseur de primes (20/12)': { ED2_ETAPES, ED2_TXT }, 'Histoires de Suzie et de Jade (20/12)': { SUZIE_ETAPES, JADE_ETAPES, SUZIE_INDICES, FAMILLE_TXT }, 'Histoire d’Igor (19/12)': { IGOR_ETAPES, IGOR_TXT }, 'Histoire d’Ed (19/12)': { ED_ETAPES, ED_TXT },
  'Fil rouge (Mélody)': { FIL, JOURNAL, JOURNAL_TXT, TRACES, LETTRE }, 'Fantôme': { GHOST_LINES: N.GHOST_LINES }, 'Demandes de fabrication': { CRAFT_LINES: N.CRAFT_LINES }, 'Black jack (Franck)': { FRANCK_JEU: N.FRANCK_JEU },
  'Jade et Bynou': { JADE_BYNOU: N.JADE_BYNOU }, 'Lony (niveau 9)': { LONY_TXT: N.LONY_TXT }, 'Ackbar (année 2)': { ACKBAR_TXT: N.ACKBAR_TXT }, 'Pistage': { PISTE_TXT, ANIMAUX_PISTE }, 'Fossiles': { FOUILLE_TXT }, 'Golden Richard': { LETTRES_GOLDEN, GOLDEN_TXT }, 'Quête du train': { TRAIN_TXT }, 'Gemmes': { GEMME_TXT }, 'Décor (examiner)': { EXAMINE }, 'Quêtes': { QUESTS }, 'Quêtes proposées par les habitants': { OFFRES, OFFRE_TXT }, 'Coups de main': { COUPS: COUP_TEXTES, COUPS_TXT, COUP_LIEUX }, 'Gazette de Farmwest': { GAZETTE, GAZETTE_LINES }, 'Hors-la-loi et primes': { HORS_LA_LOI, PRIMES_TXT }, 'Caverne sombre (salles)': { CHEMIN, CAVERNE_TXT }, 'Rivière et virevoltants': { RIV_TXT }, 'Courriers': { ...Object.fromEntries(Object.entries(MAIL).filter(([, v]) => Array.isArray(v))), LETTER },
  'Semaine du Maire (lettres)': { WEEK1 }, 'Cadeaux des niveaux 2 à 6': { LEVEL_GIFTS: MAIL.LEVEL_GIFTS }, 'Forge d’Igor': { IGOR_FORGE, IGOR_FOUR }, 'Épée de Jojo': { JOJO_KEY },
  'Scènes de cœurs (💡 à valider)': { HEART_SCENES }, 'Anniversaires': { BIRTHDAY }, 'Étal vivant (Suzie et ses pigeons)': { ETAL_TEXTS }, 'Collection (carnet)': { COLLECTION_TEXTS }, 'Mairie': { MAIRIE_TEXTS }, 'Astuces du jeu': { TIPS }, 'Tutoriel et explications': { AIDE, NIGHT_TIP }, 'Échange entre joueurs': { TRADE_TEXTS }, 'Farm Ball': { ARC_PICK }, 'Farm Ball (personnages)': { CHARS }   // 27/11 (nuit)
};
// Le registre : [{ key, group, npc, path, kind: 'str' | 'list', get(), set(v) }]
export function buildRegistry() {
  const out = [];
  const walk = (o, path, group, npc, depth = 0) => {
    if (!o || typeof o !== 'object' || depth > 6) return;
    for (const [k, v] of Object.entries(o)) {
      if (SKIP.has(k) || typeof v === 'function') continue;
      const p = path.concat(Array.isArray(o) ? String(k) : k), key = p.join('.');
      if (Array.isArray(v) && v.length && v.every(x => typeof x === 'string')) { if (v.some(x => /\s/.test(x)) || k === 'adore' || k === 'aime' || k === 'naime' || k === 'deteste') out.push({ key, group, npc, path: p, kind: 'list', get: () => v.slice(), set: a => v.splice(0, v.length, ...a) }); }
      else if (Array.isArray(v) && !v.length && (k === 'adore' || k === 'aime' || k === 'naime' || k === 'deteste' || k === 'chat')) out.push({ key, group, npc, path: p, kind: 'list', get: () => v.slice(), set: a => v.splice(0, v.length, ...a) });
      else if (isText(k, v)) out.push({ key, group, npc, path: p, kind: 'str', get: () => o[k], set: s => { o[k] = s; } });
      else if (v && typeof v === 'object') walk(v, p, group, npc, depth + 1);
    }
  };
  for (const n of PERSOS) {
    if (PRESENTATIONS[n.id] && !n.presentation) n.presentation = PRESENTATIONS[n.id];   // 14/12 : vraie phrase de présentation
    if (JOURS[n.id] && !n.jours) n.jours = JOURS[n.id];   // 14/12 : une phrase par jour
    n.presentation ??= defaultPresentation(n);   // 27/11 : chacun commence par sa phrase de présentation
    n.chat ||= [];
    n.attente ??= ATTENTE;   // 27/11 : quand il a tout dit
    walk(n, ['npc', n.id], n.name, n.id);
    if (BIOS[n.id]) out.push({ key: `bio.${n.id}`, group: n.name, npc: n.id, path: ['bio', n.id], kind: 'list', get: () => BIOS[n.id].slice(), set: a => BIOS[n.id].splice(0, BIOS[n.id].length, ...a) });
  }
  for (const [group, roots] of Object.entries(AUTRES)) for (const [name, r] of Object.entries(roots)) {
    if (Array.isArray(r) && r.every(x => typeof x === 'string')) out.push({ key: `txt.${name}`, group, npc: null, path: [name], kind: 'list', get: () => r.slice(), set: a => r.splice(0, r.length, ...a) });
    else walk(r, ['txt', name], group, null);
  }
  for (const e of out) e.base = JSON.stringify(e.get());   // valeur d'origine (pour « revenir au texte d'origine »)
  return out;
}
export { DEJA_PARLE, ATTENTE };   // 💡 🆕 (choix de l'utilisateur : une phrase d'attente)
export const defaultPresentation = n => (n.story && n.story[0] && n.story[0].h === 0 && n.story[0].t) || (n.intro && n.intro[0]) || (n.chat && n.chat[0]) || `Bonjour ! Moi, c’est ${n.name}.`;

// Une valeur envoyée par l'éditeur ou le serveur : texte court, ou liste de textes (bornés).
export const MAX_LEN = 600, MAX_LINES = 300;
export function cleanValue(kind, v) {
  if (v == null) return null;
  if (kind === 'str') return typeof v === 'string' ? v.slice(0, MAX_LEN) : null;
  return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, MAX_LINES).map(x => x.slice(0, MAX_LEN)) : null;
}
let REG = null, INDEX = null;
export const registry = () => (REG ||= buildRegistry());
const index = () => (INDEX ||= new Map(registry().map(e => [e.key, e])));
// Appliquer une modification (null = revenir à l'origine). npcs : g.npcs (copies des habitants), recopiées aussi.
export function applyText(key, v, npcs = null) {
  const e = index().get(key); if (!e) return false;
  const val = v == null ? JSON.parse(e.base) : cleanValue(e.kind, v); if (val == null) return false;
  e.set(val);
  if (npcs && e.npc && e.path[0] === 'npc' && e.path.length === 3 && npcs[e.npc]) npcs[e.npc][e.path[2]] = valueAt(e);   // champ du haut (nom, titre, présentation…) : g.npcs en a une copie
  return true;
}
const valueAt = e => { let o = e.path[0] === 'npc' ? PERSOS.find(n => n.id === e.npc) : null; for (const k of e.path.slice(2)) o = o && o[k]; return o; };
export function applyAll(map, npcs) { let n = 0; for (const [k, v] of Object.entries(map || {})) { if (k === VALID_KEY) { setValidated(v); continue; } if (applyText(k, v, npcs)) { markMine(v); n++; } } return n; }

// Résumé par habitant : combien de répliques de chaque sorte (pour voir ceux qui n'en ont pas assez).
export const ENOUGH = 8;   // 💡 en dessous, l'éditeur le signale
export function summary() {
  return PERSOS.map(n => {
    const chat = (n.chat || []).length, story = (n.story || []).length, quest = (n.questions || []).length, topics = (n.topics || []).length;
    const total = registry().filter(e => e.npc === n.id && !/\.(taste|traits)\./.test(e.key + '.') && !e.key.startsWith('bio.')).reduce((a, e) => a + (e.kind === 'list' ? e.get().filter(x => x.trim()).length : 1), 0);
    const bio = (BIOS[n.id] || []).filter(x => x && x.trim()).length;
    return { id: n.id, name: n.name, presentation: !!(n.presentation && n.presentation.trim()), chat, story, quest, topics, bio, total, low: chat + story < ENOUGH };
  });
}
// Libellé lisible d'un chemin (pour l'éditeur)
const WORDS = { presentation: 'Présentation', chat: 'Conversations (chacune dite une fois)', chatAway: 'Conversations hors du travail', story: 'Histoire (débloquée par les cœurs)', topics: 'Sujets', questions: 'Questions', traits: 'Traits (fiche)', taste: 'Goûts', adore: 'adore', aime: 'aime', naime: 'n’aime pas', deteste: 'déteste', name: 'Nom', title: 'Titre / métier', lines: 'répliques', t: 'texte', q: 'question', r: 'réaction', a: 'réponses', attente: 'Phrase d’attente (plus rien à dire)', bio: 'Bio (un texte par cœur)', steps: 'étapes', n: 'titre' };
export const label = e => (e.path[0] === 'bio' ? [WORDS.bio] : e.path.slice(e.path[0] === 'npc' || e.path[0] === 'txt' ? 2 : 1).map(k => WORDS[k] || (/^\d+$/.test(k) ? '#' + (+k + 1) : k))).join(' › ') || e.path.join('.');

// 27/11 (soir, règle de l'utilisateur) : tout texte nouveau (écrit par Claude) est marqué 🆕 tant que l'utilisateur ne l'a pas
// validé à la main dans l'éditeur. Validés = la liste du dépôt (tools/dialogues_valides.txt → data/valides.js), plus ce que
// l'utilisateur valide en jeu (en base, clé « meta.valides »), plus ce qu'il a écrit lui-même dans l'éditeur.
export const VALID_KEY = 'meta.valides';
const MINE = new Set();   // empreintes validées en jeu ou écrites par l'utilisateur
export function setValidated(list) { MINE.clear(); for (const h of list || []) MINE.add(h); }
export const validatedList = () => [...MINE];
export function markMine(v) { for (const t of [].concat(v ?? [])) if (typeof t === 'string' && t.trim()) MINE.add(textHash(t)); }
export const isNewText = t => typeof t === 'string' && t.trim() !== '' && !VALIDES.has(textHash(t)) && !MINE.has(textHash(t));
const NOT_DIALOGUE = /(^|\.)(name|title|taste|traits|adore|aime|naime|deteste)(\.|$)/;
export const checkable = e => !NOT_DIALOGUE.test(e.key);   // noms, titres, goûts et traits : pas des répliques à relire
export const newLines = e => checkable(e) ? [].concat(e.get()).filter(isNewText) : [];
export const newCount = (filter = () => true) => registry().filter(filter).reduce((n, e) => n + newLines(e).length, 0);
