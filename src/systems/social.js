import { offerTalk } from './offres.js';
import { merlinTalk } from './magie.js';
import { DEJA_PARLE, ATTENTE } from '../data/jours.js';
import { manuCacheTalk } from './cachette.js';
import { placeAtCounter, michouSees, vendorSpot } from './counters.js';
import { suzieAtStand, suzieWalking, SUZIE_STAND } from './etal.js';
import { bump } from './stats.js';
import { coopTalk } from './coopjob.js';
import { cuistotTalk, harryTalk } from './resto.js';
import '../world/agrandir-npcs.js';   // 08/12 : places des habitants dans leurs maisons agrandies
import { TOWN_SX, TOWN_SY, TOWN_B, TOWN_BENCHES, tileAt, SOLID_TILES, agC, townFx, townFy } from '../world/scenes.js';
import { ROUTINES, ROUTINE_ED_MI, SALOON_SEATS, TRAVAIL_DEHORS } from '../data/routines.js';
import { TASTES_PLUS } from '../data/tastes.js';
import { HEART_SCENES } from '../data/heartscenes.js';
import { remyTalk } from './remy.js';
import { roseTalk } from './jojo.js';   // 24/12
import { harryStory, lillyFigurine } from './harry.js';   // 25/12
import { saraStory } from './sara.js';   // 25/12
import { haileyTalk } from './hailey.js';
import { manuTalk, offreTalk } from './manu.js';
import { lunaTalk as lunaHistoire, franckTalk, telegrapheOk, telegrapheTalk } from './lunafranck.js';
import { igorTalk } from './igor.js';   // 19/12
import { edTalk, edSoinTalk } from './ed.js';
import { edBarTalk, edMiTemps } from './ed2.js';
import { apprentiBarque } from './apprenti.js';   // 21/12   // 20/12 : Ed, ancien chasseur de primes   // 19/12
import { add as addItem } from './inventory.js';
import { ITEMS } from '../data/items.js';
import { BIRTHDAYS } from '../data/birthdays.js';
export const isBirthday = (id, S) => { const b = BIRTHDAYS[id]; return !!b && b[0] === (S.season || 0) && b[1] === (S.day || 1); };
import { walkBetween, WALK_MIN, trajetMin } from './npcwalk.js';
const MICHOU_DOOR = { x: TOWN_B.U.x + TOWN_B.U.w / 2, y: TOWN_B.U.y + TOWN_B.U.h + .9 };   // 27/11 : devant le magasin général
import { minerTalk } from './bigrock.js';
import { simpletTalk } from './simplet.js';
import { roukyTalk } from './rouky.js';
import { golgolasTalk } from './golgolas.js';
import { craftRequest, craftReady, deliverCraft, craftLabel } from './craftquests.js';
import { CRAFT_LINES, FETE, FRANCK_JEU } from '../data/npcs.js';
import { franckSaloonTalk } from './saloon.js';
import { mystVetoTalk } from './veto.js';
import { mystTalk } from './myst.js';
import { suzieTalk, jadeTalk, edInviteTalk, jadeFuguee } from './famille.js';
import { jojoTalk } from './wild.js';
import { primeTalk } from './primes.js';
import { coupTalk } from './coupsdemain.js';   // 17/12
import { perduTalk } from './chariots.js';   // 18/12 : objet perdu à rendre
import { lunaTalk } from './alchemy.js';
import { igorForgeTalk } from './forge.js';
import { feteOn, feteQ, canChifoumi, chifoumi, HANDS, introDone, feteDone } from './fete.js';
import { MSG, fill } from '../data/messages.js';
import { placeFete, fetesTalk } from './fetes.js';
import { igorGhostbuster, filHabitant, MAUSOLEE } from './fantome.js';
import { placeFin, finEnCours } from './fil.js';
import { trainTalk } from './train.js';   // 22/12 : la quête du train (Igor)
import { placeAckbar, ackbarTalk } from './ackbar.js';   // 22/12 : le vieux trappeur (année 2)
import { placeLony, lonyTalk, sujetLony, rumeurLony } from './ecole.js';   // 06/12 (niveau 9)
import { sujetPoissons, donnerPoissons } from './rouky.js';   // 04/12   // 04/12
import { rrPlace, rrTalk, rumeurRed, trainSabote } from './redrhum.js';   // 04/12 (patch 0.7)   // 04/12 : textes du registre (modifiables dans l'éditeur)
// Liens sociaux avec les PNJ. Les répliques d'histoire se débloquent avec l'amitié, une par jour.
// 250 points = 1 cœur. L'amitié monte peu à peu, comme l'XP : une discussion par jour, et les quêtes (data/amitie.js).
// 17/12 (l'utilisateur) : plus de cadeaux à offrir ; les goûts ne servent plus qu'à l'étal et aux demandes. Elle ne baisse pas si on oublie quelqu'un.
export const POINTS_PER_HEART = 250;
export const DEGREES = ['adore', 'aime', 'neutre', 'naime', 'deteste'];
export function tasteOf(n, item) {
  const t = n.taste || {}, P = TASTES_PLUS[n.id] || {};
  for (const d of DEGREES) if ((t[d] || []).includes(item)) return d;
  for (const d of DEGREES) if ((P[d] || []).includes(item)) return d;   // 27/11 (nuit) : goûts complétés
  if ((n.loves || []).includes(item)) return 'adore';
  if ((n.hates || []).includes(item)) return 'deteste';
  return 'neutre';
}

export function registerNPC(g, npc) {
  g.npcs[npc.id] = { ...npc, ...(g.npcs[npc.id] || {}), ...npc };
  g.S.social[npc.id] ||= { points: 0, talked: false };
  const r = g.S.social[npc.id]; r.seen ||= []; r.asked ||= []; r.talks ||= 0;
}

// Choisit la réplique du jour : la prochaine réplique d'histoire débloquée, sinon une petite phrase.
// 19/11 : l'habitant est-il à son travail ? (Ed ne dit « bienvenue au saloon » qu'au saloon)
const atWork = n => !n.worker || n.scene === n.worker.scene;
export function nextLine(g, id) {
  const r = g.S.social[id], n = g.npcs[id];
  // 27/11 (soir, demande de l'utilisateur) : chacun commence par sa phrase de présentation ; ensuite chaque réplique n'est dite
  // qu'une fois (histoire débloquée par les cœurs, puis conversations) ; quand il a tout dit : sa phrase d'attente.
  const said = (r.said ||= []), key = t => String(t).slice(0, 60), fresh = t => t && !said.includes(key(t)), mark = t => { said.push(key(t)); if (said.length > 400) said.shift(); return t; };
  if (!r.presented && n.presentation) { r.presented = true; const i = (n.story || []).findIndex(l => l.t === n.presentation); if (i >= 0 && !r.seen.includes(i)) r.seen.push(i); return mark(n.presentation); }
  // 14/12 (l'utilisateur) : déjà parlé aujourd'hui → on le dit ; sinon l'histoire débloquée par les cœurs, puis la phrase du jour (n.jours, dans l'ordre)
  if (r.talked) return n.dejaParle || DEJA_PARLE;
  if (n.story) {
    const i = n.story.findIndex((l, k) => !r.seen.includes(k) && l.h <= hearts(r));
    if (i >= 0) { r.seen.push(i); return mark(atWork(n) || !n.story[i].away ? n.story[i].t : n.story[i].away); }
  }
  if (n.jours && n.jours.length) { const j = r.jour || 0; if (j < n.jours.length) { r.jour = j + 1; return mark(n.jours[j]); } }
  const lines = ((!atWork(n) && n.chatAway) || n.chat || n.dialog || []).filter(fresh);
  if (lines.length) return mark(lines[g.rnd() * lines.length | 0]);
  /* 24/12 (décision de l'utilisateur) : quand il a tout dit, il reprend une de ses phrases de tous les jours au hasard (plus de texte provisoire) */
  const neutres = [...(n.jours || []), ...((!atWork(n) && n.chatAway) || n.chat || n.dialog || [])].filter(t => typeof t === 'string' && t.trim() && !t.includes('✏️'));
  if (neutres.length) return neutres[g.rnd() * neutres.length | 0];
  const a = fill(n.attente || ATTENTE, { nom: n.name }); return a.includes('✏️') ? '…' : a;
}

export function talk(g, id) {
  const r = g.S.social[id], n = g.npcs[id];
  if (!r || !n) return false;
  r.seen ||= []; r.asked ||= []; r.talks ||= 0; g.talkWith = id;   // 22/11 : le PNJ à qui l'on parle se tourne vers nous, en pose neutre
  n.talkDir = g.S.scene === n.scene ? (Math.abs(g.S.x - n.x) > Math.abs(g.S.y - n.y) ? (g.S.x < n.x ? 2 : 3) : (g.S.y < n.y ? 1 : 0)) : null;
  const say = (lines, extra) => g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines, ...extra });
  { const sc = heartSceneDue(g.S, id); if (sc) { (r.scenes ||= []).push(sc.h); bump(g, 'heartScenes');   // 27/11 (nuit) : scène de cœurs, avant tout le reste
    say(sc.lines, { title: `💞 ${sc.title}`, onEnd: () => { if (sc.recette && !(g.S.recipes ||= []).includes(sc.recette)) { g.S.recipes.push(sc.recette); g.bus.emit('toast', fill(MSG.social.recette, { name: n.name })); } if (sc.gift && ITEMS[sc.gift]) { addItem(g, sc.gift, 1); g.bus.emit('toast', fill(MSG.social.offre, { name: n.name, gift: ITEMS[sc.gift].i || '', gift2: ITEMS[sc.gift].n })); } } }); if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; } }
  if (id === 'luna' && lunaHistoire(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 19/12 : l'histoire de Luna
  if (id === 'franck' && franckTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 19/12 : l'histoire de Franck
  if ((id === 'ed' || id === 'michou') && offreTalk(g, say, id)) return true;   // 19/12 : les offres de rachat du Maire
  if (id === 'hailey' && haileyTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 19/12 : l'histoire de Hailey
  if (id === 'lilly' && lillyFigurine(g, say)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/12 : la figurine de Harry
  if (id === 'sara' && saraStory(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/12 : l'histoire de Sara
  if (id === 'harry' && harryStory(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/12 : l'histoire de Harry
  if (id === 'jojo' && roseTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 24/12 : l'histoire de Jojo
  if (id === 'cuistot' && remyTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 18/12 : l'histoire de Remy
  if (id === 'ed' && edInviteTalk(g, say)) return true;   // 20/12 : le spectacle de Jade (23/12 : avant l'histoire d'Ed, sinon une étape en cours empêchait de l'inviter)
  if ((id === 'igor' && (trainTalk(g, say, trainSabote(g.S)) || igorTalk(g, say, hearts(r)))) || (id === 'cocher' && edTalk(g, say, hearts(r))) || (id === 'ed' && edBarTalk(g, say, hearts(r)))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 19/12 : histoires d'Igor et d'Ed
  if (edSoinTalk(g, id, say)) return true;   // 19/12 : Hailey ou Myst préparent le remède du vieux cheval
  if (perduTalk(g, id, say)) { if (!r.talked) { r.talked = true; r.talks++; } return true; }   // 18/12 : chariot spécial : on rend l'objet perdu
  if (!feteOn(g.S) && coupTalk(g, id, say)) return true;   // 17/12 : un coup de main (jamais avant une quête à proposer ; n'use pas la discussion du jour)
  if (id === 'ackbar' && ackbarTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 22/12
  if (id === 'lony' && lonyTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 06/12 (niveau 9)
  if (id === 'merlin' && merlinTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 14/12 : la quête de la magie
  if (id === 'redrhum' && rrTalk(g, n)) { if (!r.talked) { r.talked = true; r.talks++; } return true; }   // 04/12
  if (fetesTalk(g, id, n, say)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 04/12 (patch 0.7) : fêtes de l'année (Noël, Halloween, plage)
  if (!feteOn(g.S) && filHabitant(g, id, say)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 17/12 : le fil rouge d'abord
  if (!feteOn(g.S) && offerTalk(g, id, say)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 17/12 : une quête à proposer
  if (id === 'chef' && manuCacheTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/11 : au max d'amitié, le livre de la bibliothèque
  if (id === 'chef' && manuTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 19/12 : l'histoire de Manu
  if (id === 'harry' && coopTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/11 : le poulailler
  if (id === 'harry' && harryTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // le coffre (lot 6)
  if (id === 'golgolas' && golgolasTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // lot 13
  if (id === 'mineur' && simpletTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 20/12 : l'histoire de Simplet
  if (id === 'mineur' && minerTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // lot 29
  if (id === 'rouky' && roukyTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // lot 12 : la canne de Rouky
  if (id === 'igor' && igorGhostbuster(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 04/12 : le Ghostbuster (quête du fantôme, niveau 6)
  if (id === 'igor' && igorForgeTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/11 : la forge (niveau 7)
  if (id === 'luna' && lunaTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // niveau 9 : l'alchimie
  if (id === 'jojo' && primeTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 17/12 : la prime
  if (id === 'jojo' && jojoTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/11 : épée et clé de la caverne
  if (id === 'suzie' && suzieTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 20/12 : Suzie
  if (id === 'jade' && jadeTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 20/12 : Jade
  if (id === 'myst' && mystTalk(g, say, hearts(r))) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 20/12 : l'histoire de Myst
  if (id === 'myst' && mystVetoTalk(g, n, say)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // 25/11 : le cabinet vétérinaire
  if (id === 'cuistot' && cuistotTalk(g, n)) { if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } return true; }   // quête du four (lot 5)
  if (feteOn(g.S) && n.scene === 'ranch' && FETE.lines[id]) return feteTalk(g, id, n, r, say);
  if (id === 'franck' && n.scene === 'bar') { const first = !r.talked; if (first) { r.points += 20; r.talked = true; r.talks++; } return franckSaloonTalk(g, n, say, first ? null : FRANCK_JEU.salut); }   // 23/11 : à la table de jeu du saloon   // 22/11 : à la fête d'accueil, on fait connaissance
  if (r.talked) { g.bus.emit('toast', fill(MSG.social.dejaParleAujourd, { name: n.name })); return 'already'; }   // 19/11 : une discussion par jour (hors quête spéciale)
  // une question de temps en temps (1 discussion sur 3), une seule fois chacune
  const q = !r.talked && r.talks % 3 === 2 && (n.questions || []).find(x => !r.asked.includes(x.id) && x.h <= hearts(r));
  const before = !q && (r.presented || !n.presentation) && introDone(g.S) && !feteDone(g.S) && FETE.avant && FETE.avant[id];   // 23/11 : avant la fête, chacun en parle
  const rr = !q && rumeurRed(g.S, id); if (rr) r.points = Math.max(0, r.points - 10);   // 04/12 : les rumeurs de Red Rhum (l'amitié baisse un peu)
  const line = q ? q.q : rr || before || nextLine(g, id);
  if (!r.talked) { r.points += 20; r.talked = true; r.talks++; }
  if (q) { say([q.q], { choices: q.a.map(a => a.t), onChoose: i => answer(g, id, q.id, i) }); return q.q; }
  // Comme dans Witch'rok : la réplique reste en tête, puis on choisit un sujet ou « Rien. »
  const topics = (n.topics || []).filter(tp => (tp.h || 0) <= hearts(r)); { const l = sujetLony(g.S, id); if (l) topics.unshift(l); } { const p = sujetPoissons(g.S, id); if (p) topics.unshift(p); } if (id === 'luna' && telegrapheOk(g.S)) topics.unshift({ t: '📠 Le télégraphe', tele: true });   // 04/12 : la collection de Rouky   // 04/12 : rumeurs sur le fantôme
  const ask = { t: '🛠️ Une demande ?', craft: true };   // lot 9 : demande de fabrication de la semaine
  const all = [...topics];   // 19/12 (l'utilisateur : « tout le monde me demande du tissu, c'est bizarre ; laisser les demandes au panneau ») : plus de demande de fabrication en discutant
  say([line], { choices: [...all.map(tp => tp.t), 'Rien.'], onChoose: i => { const tp = all[i]; if (!tp) return; if (tp.tele) telegrapheTalk(g, say); else if (tp.craft) craftTalk(g, id, say); else if (tp.lony) rumeurLony(g, id, say); else if (tp.poissons) donnerPoissons(g, say); else if (tp.open) g.bus.emit('open', tp.open); else say(tp.lines); } });
  return line;
}

// Réponse à une question : petit effet sur l'amitié (lent), une seule fois.
export function answer(g, id, qid, i) {
  const r = g.S.social[id], n = g.npcs[id], q = (n.questions || []).find(x => x.id === qid), a = q && q.a[i];
  if (!a || r.asked.includes(qid)) return false;
  r.asked.push(qid); r.points += a.pts;
  g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines: [a.r] });
  return a.pts;
}

// 27/11 (nuit) : la prochaine scène de cœurs à jouer (null s'il n'y en a pas).
export function heartSceneDue(S, id) {
  const r = S.social && S.social[id]; if (!r) return null;
  return (HEART_SCENES[id] || []).find(sc => hearts(r) >= sc.h && !(r.scenes || []).includes(sc.h)) || null;
}
export const hearts = r => Math.floor(Math.max(0, r.points) / POINTS_PER_HEART);

// Position du PNJ selon l'heure (dehors le jour, chez lui le soir).
// Point situé à la fraction t (0 → 1) d'un trajet en lignes droites, et direction du pas.
export function alongPath(pts, t) {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y)), L = segs.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * L;
  for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 1; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * f, y: pts[i].y + (pts[i + 1].y - pts[i].y) * f }; } d -= segs[i]; }
  return { ...pts[pts.length - 1] };
}
function alongDir(pts, t, back) {
  const a = alongPath(pts, t), b = alongPath(pts, Math.min(1, t + .02)), dx = (b.x - a.x) * (back ? -1 : 1), dy = (b.y - a.y) * (back ? -1 : 1);
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
}
// Routine quotidienne qui varie un peu chaque jour (Hailey pour commencer). Renvoie le lieu du moment.
// Étape : [heure, lieu] ; heure ou lieu peuvent être une liste (une variante choisie selon le jour) ;
// un lieu « x? » n'a lieu qu'un soir sur deux (sinon on reste à l'étape d'avant).
export const routineDay = S => (S.year - 1) * 120 + S.season * 30 + S.day;
export function routinePlace(n, S) {
  const d = routineDay(S), pick = (v, k) => Array.isArray(v) ? v[(d * 7 + k * 3) % v.length] : v;
  const steps = (d - 1) % 7 >= 5 ? n.routine.repos : n.routine.travail;   // 19/11 : repos le samedi et le dimanche
  let at = null;
  steps.forEach(([h, p], k) => {
    const from = pick(h, k); let place = pick(p, k + 1);
    if (place.endsWith('?')) { if ((d + k) % 2) return; place = place.slice(0, -1); }
    if (S.minute >= from) at = place;
  });
  if (rainy(S) && at && at !== 'clinique') return 'maison';   // 07/12 (l'utilisateur) : jour de pluie, elle reste chez elle (hors du travail)
  return at || 'maison';
}
// Essai : le PNJ fait le tour d'un point (ellipse), t en secondes. Direction selon le sens de la marche (0 bas, 1 haut, 2 gauche, 3 droite).
export function orbitNPC(n, t) {
  const o = n.orbit, a = (t / o.period) * Math.PI * 2;
  n.scene = o.scene; n.x = o.cx + Math.cos(a) * o.rx; n.y = o.cy + Math.sin(a) * o.ry; n.walking = true;
  const vx = -Math.sin(a) * o.rx, vy = Math.cos(a) * o.ry;
  n.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 2 : 3) : (vy < 0 ? 1 : 0);
}
// 19/11 : lieux de détente du week-end (samedi : la place du centre-ville ; dimanche : le parc et la plage)
const LEISURE_SAT = TOWN_BENCHES.slice(0, 4).map(([x, y]) => ({ scene: 'town', x: x + .5, y: y + 1.4 }));   // 02/12 : bancs de la promenade (patch 0.5.0)
const LEISURE_SUN = [{ scene: 'plage', x: 22.5, y: 7.5 }, { scene: 'plage', x: 26.5, y: 8.5 }, { scene: 'town', x: 2 * townFx(45.5), y: 2 * townFy(35.5) }];   // 08/12 : centre-ville agrandi (avant 45.5, 35.5)
// 27/11 (nuit) : routine d'un habitant (src/data/routines.js) → le lieu du moment, puis l'endroit exact.
const nameHash = id => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
const rainy = S => S.weather === 'rain' || S.weather === 'storm' || S.weather === 'snow';   // 04/12 : la neige aussi garde les habitants au chaud
// Les étapes du jour (variantes et « ? » résolues), avec la pluie : [{ from, k }].
export function routineSteps(id, S) {
  const R = id === 'ed' && edMiTemps(S) ? ROUTINE_ED_MI : ROUTINES[id]; if (!R) return null;   // 21/12 : Ed à mi-temps
  const d = routineDay(S), pick = (v, k) => Array.isArray(v) ? v[(d * 7 + k * 3) % v.length] : v, out = [];
  ((d - 1) % 7 >= 5 ? R.repos : (d - 1) % 7 === 0 && R.lundi ? R.lundi : R.travail).forEach(([h, p], k) => {
    const from = pick(h, k); let place = pick(p, k + 1);
    if (place.endsWith('?')) { if ((d + k) % 2) return; place = place.slice(0, -1); }
    if (place === 'balade') { const N = NPC_WALKS[id]; if (N && N.every && S.day % N.every) place = 'travail'; }   // une promenade « tous les N jours »
    if (rainy(S) && place !== 'mairie' && place !== 'absent' && !(id === 'apprenti' && (place === 'transat' || place === 'quai')) && !(place === 'travail' && !TRAVAIL_DEHORS.includes(id))) place = 'maison';   // 07/12 (l'utilisateur) : jour de pluie, chacun reste chez soi (sauf au travail sous un toit ; 21/12 : l'apprenti reste sur son transat, parasol ouvert)
    if (S.weather === 'storm' && place === 'saloon' && from >= 1080) place = 'maison';   // 04/12 : l'orage gronde, chacun rentre chez soi le soir
    if (S.weather === 'drought' && (place === 'balade' || place === 'place') && from >= 720 && from < 1020) place = 'saloon';   // 04/12 : en pleine chaleur, à l'ombre du saloon
    if (out.length && out[out.length - 1].k === place) return;
    out.push({ from, k: place });
  });
  return out;
}
// Étape en cours et la précédente (null le matin, avant la première étape : il est chez lui).
export function routineNow(id, S) {
  const st = routineSteps(id, S); if (!st) return null;
  let i = -1; st.forEach((e, j) => { if (S.minute >= e.from) i = j; });
  return i < 0 ? { k: 'maison', from: 0, prev: null } : { k: st[i].k, from: st[i].from, prev: i > 0 ? st[i - 1].k : (st[i].from > 0 ? 'maison' : null) };
}
export function routineKey(id, S) { const r = routineNow(id, S); return r && r.k; }
export const ROUTINE_MAX_MIN = 45;   // 07/12 : un trajet de routine dure au plus 45 min de jeu (il presse le pas sur les longs trajets, sinon il arriverait après la fin de l'étape)
export const NPC_WALKS = {};   // id → sa promenade (rempli par routineSpot / placeNPC)
export const JOUR = { d: 0 };   // 25/12 : jour de la routine en cours (posé par placeNPC) : les lieux de loisir changent d'un jour à l'autre
export function routineSpot(n, k) {
  const h = nameHash(n.id);
  if (k === 'maison') return n.home ? { scene: n.home, ...(n.inside || { x: 3.5, y: 4.6 }) } : { scene: 'none' };
  if (k === 'travail') return n.worker ? { scene: n.worker.scene, ...n.worker.at } : n.day ? { scene: n.outScene || n.dayScene || 'town', ...n.day } : vendorSpot(n) || { scene: 'none' };   // 04/12 : un vendeur « au travail » est dans sa boutique
  if (n.spots && n.spots[k]) return n.spots[k];   // 21/12 : lieux propres à un habitant (l'apprenti : transat, quai)
  if (k === 'balade') { const w = (n.walks || [])[0]; return w ? { scene: w.scene, ...w.at } : routineSpot(n, 'place'); }
  // 04/12 (I9, tools/routines.mjs) : deux habitants tiraient parfois le même point de balade (l'un dans l'autre) : petit décalage selon le nom
  const i0 = Object.keys(ROUTINES).indexOf(n.id), ix = i0 >= 0 ? i0 : Object.keys(ROUTINES).length + h % 7;   // (un rang par habitant : jamais le même décalage ; 07/12 : aussi pour Mme Lilly, Jade, Lony)
  const ecart = p => { const C = [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [1, 1], [-1, 1], [0, -1], [2, 1], [-2, 1], [1, -1], [-1, -1], [3, 0], [-3, 0], [0, 2], [2, -1], [-2, -1], [3, 1], [-3, 1], [1, 2], [-1, 2], [2, 2], [-2, 2], [0, -2], [3, -1], [-3, -1], [1, -2], [-1, -2]];   /* 25/12 : plus de places autour d'un même coin (routines variées) */
    const ok = ([a, b]) => { const t = tileAt(p.scene, Math.floor(p.x + a), Math.floor(p.y + b)); return t != null && !SOLID_TILES.includes(t); };
    const libres = C.filter(ok); const [a, b] = libres.length ? libres[ix % libres.length] : [0, 0]; return { ...p, x: p.x + a, y: p.y + b }; };
  if (k === 'place' && n.id === 'ivan') { const c = routineSpot({ id: 'chef' }, 'place'), libre = dx => { const t = tileAt(c.scene, Math.floor(c.x + dx), Math.floor(c.y)); return t != null && !SOLID_TILES.includes(t); };   // 24/12 (l'utilisateur) : le dimanche matin, Ivan se tient à côté de Manuel (plus l'un dans l'autre)
    return { ...c, x: c.x + (libre(1) ? 1 : -1) }; }
  if (k === 'place') return ecart(LEISURE_SAT[(h + JOUR.d) % LEISURE_SAT.length]);   // 25/12 (l'utilisateur) : un coin différent selon le jour
  if (k === 'dimanche') return ecart(LEISURE_SUN[(h + JOUR.d) % LEISURE_SUN.length]);
  if (k === 'mairie') return { scene: 'town', x: TOWN_B.W.x + TOWN_B.W.w / 2, y: TOWN_B.W.y + TOWN_B.W.h + .7 };   // 02/12 : devant la porte de la mairie
  if (k === 'saloon') { const i = Object.keys(ROUTINES).indexOf(n.id); return { scene: 'bar', ...agC('bar', SALOON_SEATS[(i < 0 ? h : i) % SALOON_SEATS.length]) }; }
  return { scene: 'none' };
}
// 17/12 : la fin du fil rouge : les cases libres devant le mausolée, les plus proches d'abord (une sur deux)
let FIN = null;
const placesFin = () => (FIN ||= (() => { const L = [], cx = MAUSOLEE.x + 1, cy = MAUSOLEE.y + MAUSOLEE.h + 1.5;
  for (let y = MAUSOLEE.y - 4; y <= MAUSOLEE.y + 3; y++) for (let x = MAUSOLEE.x - 12; x <= MAUSOLEE.x + 4; x++) if ((x + y) % 2 === 0 && !(x >= MAUSOLEE.x - 1 && x <= MAUSOLEE.x + MAUSOLEE.w && y <= MAUSOLEE.y + 2 && y >= MAUSOLEE.y - 1) && !SOLID_TILES.includes(tileAt('quartier', x, y))) L.push({ x: x + .5, y: y + .8 });
  return L.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)); })());
export function placeNPC(n, S, OUT_FROM, OUT_TO) {
  JOUR.d = routineDay(S) || 0;
  if (finEnCours(S)) { const p = placeFin(S, n.id, placesFin()); if (p) { n.scene = 'quartier'; n.x = p.x; n.y = p.y; n.walking = false; n.sleeping = false; n.dir = n.x < MAUSOLEE.x ? 3 : 2; return; } }
  if (n.id === 'jade' && jadeFuguee(S)) { n.scene = 'none'; n.walking = false; n.sleeping = false; n._virt = null; return; }   // 21/12 : pendant la fugue, Jade n'est plus à sa place (elle est au fond de la forêt)
  if (n.id === 'redrhum') { const p = rrPlace(S); n.scene = p.scene; if (p.x != null) { n.x = p.x; n.y = p.y; } n.walking = false; n.sleeping = false; return; }   // 04/12 : Red Rhum (année 2)
  { const p = placeFete(S, n.id); if (p) { n.scene = p.scene; n.x = p.x; n.y = p.y; n.walking = false; n.sleeping = false; n.dir = 0; return; } }   // 04/12 (patch 0.7) : tout le monde à la fête
  // 02/12 (l'utilisateur) : personne ne tient l'étal. Tant que Hailey ne nous l'a pas présenté, elle l'attend devant (elle y va à
  // pied le matin et rentre à pied le soir) ; seule exception : si on est soigné à la clinique, elle y est. Ensuite, elle vit sa vie.
  if (n.id === 'hailey' && S.scene === 'clinique') n.backT = null;
  if (n.id === 'hailey' && S.scene !== 'clinique' && suzieAtStand(S)) {   // revenue de la clinique : elle retourne à l'étal à pied
    if (n.scene === 'clinique' && n.backT == null) n.backT = S.minute;
    if (n.backT != null && S.minute - n.backT < WALK_MIN) { const w = walkBetween({ scene: 'clinique', x: n.x, y: n.y }, { scene: 'place', ...SUZIE_STAND }, (S.minute - n.backT) / WALK_MIN);
      if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return; } }
    n.backT = null; }
  if (n.id === 'hailey' && S.scene !== 'clinique' && (S.minute ?? 600) >= 360 && (S.minute ?? 600) < 1140 && !(S.quests && S.quests.etal && S.quests.etal.met)) { n.scene = 'none'; n.walking = false; n.sleeping = false; n._virt = null; return; }   // 07/12 : sans position « virtuelle » (sinon une 2e Hailey repartait de l'étal pendant la scène)   // 06/12 (l'utilisateur : elle partait au nord pendant sa présentation) : avant la présentation de l'étal, elle attend devant, sans marcher
  if (n.id === 'hailey' && S.scene !== 'clinique' && false) { const sw = suzieWalking(S);   // 06/12 : une fois l'étal présenté, plus d'aller-retour à pied vers l'étal
    if (sw) { const st = { scene: 'place', ...SUZIE_STAND }, home = { scene: n.home, ...n.inside }, w = sw.in ? walkBetween(home, st, sw.u) : walkBetween(st, home, sw.u);
      if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return; } }
    if (suzieAtStand(S)) { n.scene = 'none'; n.walking = false; n.sleeping = false; n._virt = { scene: 'place', ...SUZIE_STAND }; return; } }   // 04/12 : arrivée, elle ne « marche » plus   // 03/12 (lot 3) : _virt : où on la voit (pour partir à pied)   // (dessinée devant l'étal : renderer.js)
   // elle nous présente l'étal (dessinée sur la place)
  if (n.id === 'michou') michouSees(S, MICHOU_DOOR);   // il rentre dans sa boutique dès qu'il nous voit
  if (placeAtCounter(n, S, MICHOU_DOOR, () => routineSpot(n, routineKey(n.id, S) || 'maison'))) return;   // 27/11 (lot 4, [4] [6]) : aux heures d'ouverture derrière son comptoir, sauf le dimanche
  if (n.mystic) return placeMyst(n, S);
  if (n.routine) { const p = n.places[routinePlace(n, S)];
    { const m0 = S.minute; let p0 = null; S.minute = m0 - WALK_MIN; try { p0 = n.places[routinePlace(n, S)]; } finally { S.minute = m0; }   // 24/12 : il marche d'un lieu à l'autre au lieu d'apparaître (Jade, Mme Lilly…)
      if (p0 && p0 !== p && p0.scene !== 'none' && p.scene !== 'none') { let k = 1; while (k < WALK_MIN) { S.minute = m0 - k; let q; try { q = n.places[routinePlace(n, S)]; } finally { S.minute = m0; } if (q === p0) break; k++; }
        const w = walkBetween(p0, p, Math.min(1, (k - 1) / WALK_MIN)); if (w && k < WALK_MIN) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return; } } }
    n.scene = p.scene; n.x = p.x; n.y = p.y; n.walking = false; faceP(n, S); return; }
  if (n.id === 'apprenti' && !edMiTemps(S)) { n.scene = 'none'; n.walking = false; n.sleeping = false; return; }   // 21/12 : l'apprenti n'arrive qu'avec Ed à mi-temps
  if (n.id === 'apprenti') { const b = apprentiBarque(S); if (b && b.avec) { n.scene = 'port'; n.x = b.x + .7; n.y = b.y + .3; n.walking = false; n.sleeping = false; n.dir = 0; return; } }   // 21/12 : dans sa barque, vers le sud
  if (ROUTINES[n.id]) { if (n.walks && n.walks[0]) NPC_WALKS[n.id] = n.walks[0];
    const R = routineNow(n.id, S), k = R.k, p = routineSpot(n, k); n.where = k; n.sleeping = false;
    const p0 = R.prev && R.prev !== k ? routineSpot(n, R.prev) : null, w = p0 && p0.scene !== 'none' ? walkBetween(p0, p, (S.minute - R.from) / Math.min(ROUTINE_MAX_MIN, trajetMin(p0, p))) : null;   // 27/11 (nuit) : il marche jusque-là (07/12 : au pas, par le chemin le plus court)
    if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; return; }
    n.scene = p.scene; if (p.x != null) { n.x = p.x; n.y = p.y; } n.walking = false; n.dir = k === 'travail' && n.worker ? 0 : restDir(n); if (k === 'transat') { n.sleeping = true; n.dir = 0; } return; }   // 21/12 : l'apprenti somnole sur son transat
  if (n.id === 'ackbar') { const p = placeAckbar(S); n.scene = p.scene; if (p.x != null) { n.x = p.x; n.y = p.y; } n.walking = false; n.sleeping = false; n.dir = 0; return; }   // 22/12 : Ackbar (année 2)
  if (n.id === 'lony') { const p = placeLony(n, S); if (p) { n.scene = p.scene; n.walking = false; n.sleeping = false; return; } }   // 06/12 (niveau 9) : Lony n'est là qu'après le niveau 9
  if (n.stay) { n.scene = n.home; Object.assign(n, n.inside); n.walking = false; faceP(n, S); return; }   // reste chez lui (Suzie, Jade)
  if (n.worker) { // au travail de longues heures, sinon introuvable
    const w = n.worker, day = S.minute >= w.from && S.minute < w.to && !(n.napping && rainy(S)), off = !n.napping && (routineDay(S) - 1) % 7 >= 5;
    if (off) {   // 19/11 : le week-end, pas de travail : on se promène sur la place du centre-ville (ou au parc le dimanche)
      const sun = (routineDay(S) - 1) % 7 === 6, p = routineSpot(n, sun ? 'dimanche' : 'place');   // 07/12 : avec le petit décalage (Mme Lilly et Lony étaient l'un dans l'autre le samedi)
      const outNow = !rainy(S) && S.minute >= 600 && S.minute < 1140;   // 07/12 : jour de pluie, on reste chez soi
      if (!rainy(S)) { const home = { scene: n.home || 'none', ...(n.inside || w.at) }, dehors = { scene: p.scene, x: p.x, y: p.y };   // 24/12 : il marche jusqu'à la place (et rentre) au lieu d'y apparaître
        const wk = home.scene !== 'none' && (S.minute >= 600 && S.minute < 600 + WALK_MIN ? walkBetween(home, dehors, (S.minute - 600) / WALK_MIN) : S.minute >= 1140 && S.minute < 1140 + WALK_MIN ? walkBetween(dehors, home, (S.minute - 1140) / WALK_MIN) : null);
        if (wk) { n.scene = wk.scene; n.x = wk.x; n.y = wk.y; n.dir = wk.dir; n.walking = wk.scene !== 'none'; n.sleeping = false; return; } }
      n.scene = outNow ? p.scene : (n.home || 'none'); Object.assign(n, outNow ? { x: p.x, y: p.y } : (n.inside || w.at)); n.walking = false; faceP(n, S); n.sleeping = false; return;
    }
    { const home = { scene: n.home || 'none', ...(n.inside || w.at) }, job = { scene: w.scene, ...w.at };   // 01/12 : il marche jusqu'à son poste le matin (et rentre le soir) au lieu d'y apparaître d'un coup
      const D = trajetMin(home, job);   // 07/12 (l'utilisateur) : au pas, zone par zone (Lony de l'école au buisson : on peut le suivre)
      const wk = S.minute >= w.from - D + WALK_MIN && S.minute < w.from + WALK_MIN ? walkBetween(home, job, (S.minute - (w.from - D + WALK_MIN)) / D) : S.minute >= w.to && S.minute < w.to + D ? walkBetween(job, home, (S.minute - w.to) / D) : null;
      if (wk) { n.scene = wk.scene; n.x = wk.x; n.y = wk.y; n.dir = wk.dir; n.walking = wk.scene !== 'none'; n.sleeping = false; return; } }
    const on = day;
    n.scene = on ? w.scene : (n.home || 'none'); Object.assign(n, on ? w.at : (n.inside || w.at)); n.walking = false; n.dir = 0;
    if (n.napping) n.sleeping = on;   // lot 12 : Rouky fait la sieste dehors le jour
    return;
  }
  const out = S.minute >= OUT_FROM && S.minute < OUT_TO;
  n.walking = false;
  const walk = (n.walks || []).find(w => S.day % (w.every || 1) === 0 && S.minute >= w.from && S.minute < w.to);
  if (walk && (!n.shy || hearts(S.social[n.id] || { points: 0 }) >= n.shy.minHearts)) { n.scene = walk.scene; Object.assign(n, walk.at); n.dir = 0; return; } // promenade en forêt
  else if (!n.home && n.commute) { // il sort de chez lui et marche jusqu'à sa place (et rentre le soir)
    const m = S.minute, k = n.commuteMin || 40, go = m >= OUT_FROM && m < OUT_FROM + k, back = m >= OUT_TO && m < OUT_TO + k;
    if (go || back) { const t = go ? (m - OUT_FROM) / k : 1 - (m - OUT_TO) / k; n.scene = n.dayScene || 'town'; Object.assign(n, alongPath(n.commute, t)); n.walking = true; n.dir = alongDir(n.commute, t, back); }
    else { n.scene = out ? (n.dayScene || 'town') : 'none'; Object.assign(n, n.day); }
  }
  else if (!n.home) { n.scene = out ? (n.dayScene || 'town') : 'none'; Object.assign(n, n.day); }
  else if (n.shy) { // sort seulement en fin de journée, une fois qu'il a assez confiance
    const r = S.social[n.id], goes = r && hearts(r) >= n.shy.minHearts && S.minute >= n.shy.from && S.minute < n.shy.to;
    n.scene = goes ? (n.outScene || 'farm') : n.home; Object.assign(n, goes ? n.day : n.inside);
    if (goes && r && !r.wentOut) { r.wentOut = true; n.justOut = true; }
  }
  else { n.scene = out ? (n.outScene || 'farm') : n.home; Object.assign(n, out ? n.day : n.inside); }
  // 24/11 (demande de l'utilisateur) : un habitant immobile ne suit plus le héros du regard ; il ne se tourne vers lui
  // que quand on lui parle (talkDir, voir talk()).
  n.dir = restDir(n);
}
// Marche en ligne droite vers un point ; renvoie true une fois arrivé.
function walkTo(n, t, st = 0.06) {
  const dx = t.x - n.x, dy = t.y - n.y, d = Math.hypot(dx, dy);
  n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
  if (d <= st) { n.x = t.x; n.y = t.y; n.walking = false; return true; }
  n.walking = true; n.x += dx / d * st; n.y += dy / d * st; return false;
}
const faceP = n => { n.dir = restDir(n); };   // 24/11 : plus de regard qui suit le héros
// Orientation au repos : celle du lieu (dir) si elle est donnée, sinon de face.
export const restDir = n => n.restDir ?? 0;
// Pendant une discussion, l'habitant regarde le héros (renderer : talkDir quand g.talkWith est lui).
export const shownDir = (g, id, n) => g.talkWith === id && n.talkDir != null ? n.talkDir : n.dir;
// Myst : il attend le joueur sur le quai ; après les premières pensées du héros, il vient lui parler (plan,
// tente, liste des tâches, outil pour couper les arbres), puis redescend chez lui. Ensuite, il ne sort que le soir.
const MYST_WAKE = 3.5;
export function placeMyst(n, S) {
  const st = S.intro && S.intro.myst, R = n.route;
  n.sleeping = false;
  const step = S.intro && S.intro.step;
  if (step && step !== 'done') {   // Farmwest : sur le quai de la gare, puis assis dans la diligence (on ne le voit pas)
    n.walking = false; n.scene = 'none';   // 23/11 : c'est le Maire qui attend sur le quai (Myst n'aime pas trop sortir)
    return;
  }
  if (st === 'sleep' || st === 'wait' || st === 'talk') {   // il attend le joueur sur le quai
    n.scene = 'farm'; Object.assign(n, n.waitAt); n.walking = false; n.leg = R.length - 1;
    if (st !== 'talk' && S.intro.arrived && (S.scene || 'farm') === 'farm') S.intro.myst = 'talk';
    faceP(n, S);
    return;
  }
  if (st === 'leaving') {
    if (n.scene !== 'farm' || !Number.isFinite(n.x)) { n.scene = 'farm'; Object.assign(n, n.waitAt); n.leg = R.length - 1; }
    if (n.leg == null) n.leg = R.length - 1;
    if (walkTo(n, R[Math.max(0, n.leg)])) { if (n.leg > 0) n.leg--; else { S.intro.myst = 'done'; n.scene = 'none'; } }
    return;
  }
  n.walking = false;
  const out = st === 'done' && !rainy(S) && S.minute >= n.night.from && S.minute < n.night.to;   // 07/12 (l'utilisateur) : jour de pluie, il reste chez lui
  if (rainy(S)) { n.scene = 'none'; return; }
  { const spot = { scene: n.outScene, ...n.night.at }, none = { scene: 'none', x: 0, y: 0 }, m = S.minute, N = n.night;   // 04/12 : il arrive et repart par une porte (ne disparaît plus sur place)
    const w = st !== 'done' ? null : m >= N.from && m < N.from + WALK_MIN ? walkBetween(none, spot, (m - N.from) / WALK_MIN) : m >= N.to && m < N.to + WALK_MIN ? walkBetween(spot, none, (m - N.to) / WALK_MIN) : null;
    if (w) { n.scene = w.scene; n.x = w.x; n.y = w.y; n.dir = w.dir; n.walking = w.scene !== 'none'; n.sleeping = false; return; } }
  n.scene = out ? n.outScene : 'none'; Object.assign(n, n.night.at);
  faceP(n, S);
}
// Accueil de Myst : il parle une fois, montre le plan, puis repart.
export function mystTick(g) {
  const S = g.S, n = g.npcs.myst;
  if (!n || !n.arrival || !S.intro || S.intro.myst !== 'talk' || g.mystSaid || (S.scene || 'farm') !== 'farm') return false;
  g.mystSaid = true;
  const r = S.social.myst; if (r) r.metAt = S.day;
  g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines: n.arrival, onEnd: () => { S.intro.myst = 'leaving'; g.bus.emit('showMap'); } });
  return true;
}

export function findNPCAt(g, tx, ty) {
  const sc = g.S.scene || 'farm';
  for (const id in g.npcs) { const n = g.npcs[id]; if ((n.scene || 'farm') === sc && Math.hypot(n.x - (tx + .5), n.y - .3 - (ty + .5)) < 1) return n; }
  return null;
}

export function socialNewDay(S) {
  for (const id in S.social) S.social[id].talked = false;
}

// Lot 9 : l'habitant donne (ou reprend) sa demande de fabrication de la semaine.
export function craftTalk(g, id, say) {
  const S = g.S, q = craftRequest(g, id), fill = t => t.replace('{objet}', q ? craftLabel(q) : '');
  if (!q) { say([CRAFT_LINES.none]); return 'none'; }
  if (q.done) { say([CRAFT_LINES.done]); return 'done'; }
  if (craftReady(S, q)) { say([CRAFT_LINES.give], { onEnd: () => deliverCraft(g, id) }); return 'give'; }
  const first = !q.seen; q.seen = true;
  say([fill(first ? CRAFT_LINES.ask : CRAFT_LINES.wait) + ` (récompense : ${q.reward} $)`]);
  return first ? 'ask' : 'wait';
}

// 22/11 (règle de l'utilisateur) : image de marche d'un PNJ. Il ne marche que s'il s'est vraiment déplacé depuis l'image
// précédente ; s'il est arrêté, ou si on lui parle (même quand il se tourne vers nous), il prend sa pose neutre (0).
export function npcPose(n, now, talkingTo = null) {
  const moved = n._lx != null && Math.hypot(n.x - n._lx, n.y - n._ly) > 1e-4;
  n._lx = n.x; n._ly = n.y; if (moved) n._mt = now;
  if (talkingTo === n.id || !n.walking || now - (n._mt ?? -1e9) > 150) return 0;
  return 1 + ((now / 85 | 0) % 8);
}

// 22/11 : à la fête, chaque habitant se présente (amitié comme une discussion du jour) ; certains proposent un chifoumi.
export function feteTalk(g, id, n, r, say) {
  const q = feteQ(g.S); (q.met ||= []);
  if (!q.met.includes(id)) { q.met.push(id); if (!r.talked) { r.points += 20; r.talked = true; r.talks++; } }
  const play = canChifoumi(g.S, id);
  const lines = [FETE.lines[id]];
  if (!play) { say(lines); return 'fete'; }
  say(lines, { choices: ['✊ Un chifoumi ?', 'Rien.'], onChoose: i => { if (i === 0) say([FETE.chifoumi.ask], { choices: [...HANDS], onChoose: k => chifoumi(g, id, k, say) }); } });
  return 'fete';
}
