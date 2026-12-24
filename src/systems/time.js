import { agenda, bilan, releve } from './agenda.js';   // 25/12
import { chariotNewDay } from './chariots.js';
import { ghostNuit } from './ghost.js';
import { manaTick } from './magie.js';
import { genre } from '../core/genre.js';   // 25/11 : rêves accordés au genre du héros
import { mairieNewDay } from './mairie.js';
import { bump } from './stats.js';
import { forecastNewDay } from './calendar.js';
import { standNewDay } from './stand.js';
import { cropsNewDay } from './farming.js';
import { mailNewDay } from './mail.js';
import { levelOf } from './level.js';
// Temps qui passe, jours, saisons, sommeil.
import { CFG } from '../config.js';
import { SPAWN } from '../world/map.js';
import { rollWeather, meteoCultures } from './weather.js';
import { CROPS } from '../data/crops.js';
import { VEGGIES } from '../data/veggies.js';
import { rollRainbow } from './nature.js';
import { animalsNewDay } from './animals.js';
import { socialNewDay } from './social.js';
import { regrow, seasonRestock } from './resources.js';
import { syncForest, syncZones } from '../world/scenes.js';
import { toClinic } from './clinic.js';
import { DREAMS, FETE } from '../data/npcs.js';
import { feteDue } from './fete.js';
import { bedWait } from './netclock.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
import { TOOLS } from '../data/items.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export function tickTime(g, dtMs) {
  g.timeAcc += dtMs;
  while (g.timeAcc >= CFG.MS_PER_MIN) {
    g.timeAcc -= CFG.MS_PER_MIN;
    g.S.minute++;
    manaTick(g.S);   // 14/12 : le mana remonte doucement
    if (g.S.minute === CFG.SLEEP_FROM) remind18(g);
    if (!g.S.zen && (g.S.minute === CFG.BED_LIMIT - 120 || g.S.minute === CFG.BED_LIMIT - 30)) { g.bus.emit('toast', g.S.minute === CFG.BED_LIMIT - 30 ? MSG.time.alerte0h30 : MSG.time.alerte23h); g.bus.emit('sfx', 'denied'); }   // 21/12 (l'utilisateur) : alertes à 23 h et 0 h 30
    if (g.netClock && g.S.minute >= CFG.BED_LIMIT - 1) { g.S.minute = CFG.BED_LIMIT - 1; g.timeAcc = 0; return; }   // 03/12 (lot 2) : à plusieurs, le serveur change le jour
    if (g.S.minute >= CFG.BED_LIMIT) { if (g.S.zen && !g.netClock) { const from = g.S.energy; newDay(g, true); nightTransition(g, from); return; } endormiDehors(g); return; }   // 25/12 : mode sans pression (solo) : on s'endort tranquillement, sans clinique
  }
}

// 21/12 (l'utilisateur) : pas couché à 1 h : le héros s'endort sur place, fondu au noir qui explique, réveil à la clinique.
export function endormiDehors(g) {
  const S = g.S, from = S.energy; newDay(g, false, true); toClinic(g, 'nuit');
  g.bus.emit('night', { from: Math.max(0, Math.round(from)), to: Math.round(S.energy), max: S.maxE, dream: genre(MSG.time.endormiDehors, S), name: S.name, paid: (S.stand && S.stand.paid) || null, dehors: true });
}
export function newDay(g, slept, tard) {
  const S = g.S;
  S.day++;
  let newSeason = false;
  if (S.day > CFG.MONTH_DAYS) { S.day = 1; S.season = (S.season + 1) % 4; if (S.season === 0) S.year++; newSeason = true; }   // 19/11 : un mois (une saison) = 30 jours
  S.minute = CFG.DAY_START;
  g.timeAcc = 0;
  syncForest(S); syncZones(S);   // 04/12 (I8, choix de l'utilisateur) : forêt et dédale profond chaque semaine, carrière chaque saison (avant la repousse)
  if (slept) { S.energy = S.maxE; S.hp = S.maxHp; bump(g, 'nights'); }   // (statistiques : nuits dormies, lit ou tente)   // 27/11 (lot 1, [21]) : une nuit de sommeil rend toute la vie et toute l'énergie
  else if (!tard) g.bus.emit('toast', MSG.time.nuitPasseeDehors);   // 21/12 : pas ce message si on s'est endormi dehors (le fondu explique)   // l'énergie reste comme elle était
  S.pluieHier = S.weather === 'rain' || S.weather === 'storm';   // 25/12 : flaques le matin après la pluie
  S.weather = rollWeather(S.season, g.rnd()); forecastNewDay(g);   // 19/11 : la météo prévue sur le panneau de la place
  rollRainbow(g); chariotNewDay(g); if (slept) ghostNuit(S);   // 17/12
  animalsNewDay(S);
  socialNewDay(S);
  regrow(g);
  cropsNewDay(S); { const m = meteoCultures(g, CROPS, id => (VEGGIES.find(v => v.id === id) || {}).s); if (m && (m.avance || m.retard || m.perdues)) g.bus.emit('toast', fill(MSG.time['meteo_' + S.weather], m)); }   // 04/12 : météo vivante
  mailNewDay(g, levelOf(S.pxp || 0)); const paid = standNewDay(g); mairieNewDay(g);   // 22/11 : la nuit, le coursier apporte l'argent de l'étal
  if (!slept && paid) g.bus.emit('toast', fill(MSG.time.franckCoursierNuit, { total: paid.total }));   // 19/11 : l'étal vend pendant la nuit
    // 18/11 : le blé mûrit en un jour ; courrier des graines le lendemain de la pelle
  if (newSeason && S.objs) seasonRestock(g);
  // (lot 11 / 04/12 I8 : forêt, carrière et dédale synchronisés plus haut, avant la repousse)   // lot 8 : la nature reprend ses droits à chaque saison
  clearDrops(g);
  g.enemies.length = 0;
  g.bus.emit('newDay', { slept });
}

// 04/12 (décision de l'utilisateur) : la nuit, les objets laissés au sol disparaissent (avant, ils restaient pour toujours et
// alourdissaient la sauvegarde). Les OUTILS posés au sol restent (on ne perd jamais sa hache). En multi, la nuit est la même pour
// tous (heure du serveur) : on oublie aussi les objets posés par les autres et ce qui a déjà été ramassé.
export function clearDrops(g) {
  const S = g.S, isTool = id => TOOLS.some(t => t.id === id);
  if (S.drops) S.drops = S.drops.filter(d => isTool(d.id));
  if (g.netDrops) for (const k of Object.keys(g.netDrops)) if (!isTool(g.netDrops[k].id)) delete g.netDrops[k];
  g.dropGone = {}; g.toolWarned = {};
}
// Lot 8 : transition de la nuit — un court moment où l'énergie remonte, un rêve ou une prémonition, puis sauvegarde automatique
// (l'interface écoute 'night' ; la sauvegarde suit l'événement 'newDay').
export function pickDream(g) {
  const S = g.S; let i = g.rnd() * DREAMS.length | 0;
  if (i === S.lastDream) i = (i + 1) % DREAMS.length;   // jamais deux fois de suite le même
  S.lastDream = i; return DREAMS[i];
}
export function nightTransition(g, from) {
  const S = g.S, n = { from: Math.max(0, Math.round(from)), to: Math.round(S.energy), max: S.maxE, dream: genre(pickDream(g), S), name: S.name, paid: (S.stand && S.stand.paid) || null };   // 22/11 : récapitulatif des ventes de l'étal
  n.bilan = bilan(S, g.releve); n.demain = agenda(S, g.now()); g.releve = releve(S);   // 25/12 : le résumé de la journée et le carnet de demain
  g.bus.emit('night', n); return n;
}

export function sleep(g) {
  // 01/12 (demande de l'utilisateur) : on peut dormir à toute heure (plus d'attente jusqu'à 18 h)
  if (feteDue(g.S)) { g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines: FETE.sleep }); return false; }   // 22/11 : d'abord se présenter au Maire
  if (g.netClock && !g.clockNight) return bedWait(g, () => sleep(g));   // 03/12 (lot 2) : à plusieurs, on attend que tous soient au lit
  const from = g.S.energy;
  newDay(g, true);
  nightTransition(g, from);
  ((g.S.quests ||= {}).debut ||= {}).dormi = true;
  g.bus.emit('sfx', 'sleep');
  g.bus.emit('toast', MSG.time.bonneNuit);
  return true;
}

export function fmtTime(m) {
  const h = Math.floor(m / 60) % 24, mm = m % 60;
  return String(h).padStart(2, '0') + ':' + String(mm - mm % 10).padStart(2, '0');
}

// Rappel de 18h, chaque soir après le premier conseil.
export function remind18(g) {
  const S = g.S, q = (S.quests || {}).debut || {};
  if (!q.nuit) return false;   // le premier soir, c'est le grand conseil (nightTip)
  g.bus.emit('toast', MSG.time.n18hPenseAller);
  return true;
}

// 19/11 : jours de la semaine, du lundi au dimanche (le 1er jour de la partie est un lundi). Le week-end, on ne travaille pas.
export const dayIndex = S => ((S.year || 1) - 1) * 4 * CFG.MONTH_DAYS + (S.season || 0) * CFG.MONTH_DAYS + (S.day || 1);
export const weekday = S => (dayIndex(S) - 1) % 7;          // 0 = lundi … 6 = dimanche
export const weekdayName = S => CFG.WEEKDAYS[weekday(S)];
export const isWeekend = S => weekday(S) >= 5;
