// 19/11 : le grand panneau de la place : météo du jour et des 3 jours suivants, événements à venir. Logique pure.
import { CFG } from '../config.js';
import { rollWeather } from './weather.js';
import { FESTIVALS } from '../data/requests.js';
import { FETES } from './fetes.js';   // 04/12 (patch 0.7)
import { BIRTHDAYS, NAMES } from '../data/birthdays.js';
export const FORECAST_DAYS = 3;
const DE = ['du printemps', "de l'été", "de l'automne", "de l'hiver"];
const M = () => CFG.MONTH_DAYS;
// Jour n après aujourd'hui → { day, season, year, idx (dayIndex), wd (0 = lundi) }
export function dayAfter(S, n) {
  const idx0 = ((S.year || 1) - 1) * 4 * M() + (S.season || 0) * M() + (S.day || 1), idx = idx0 + n, z = idx - 1;
  return { idx, day: z % M() + 1, season: Math.floor(z / M()) % 4, year: Math.floor(z / (4 * M())) + 1, wd: z % 7 };
}
// Prévisions : S.forecast[k] = météo du jour J+1+k (tirées d'avance, pour qu'elles soient justes).
export function ensureForecast(g) {
  const S = g.S; S.forecast ||= [];
  while (S.forecast.length < FORECAST_DAYS) S.forecast.push(rollWeather(dayAfter(S, S.forecast.length + 1).season, g.rnd()));
  return S.forecast;
}
// Au matin (après S.day++) : la météo du jour est celle prévue la veille.
export function forecastNewDay(g) {
  const S = g.S, next = S.forecast && S.forecast.length ? S.forecast.shift() : null;
  if (next) S.weather = next;
  ensureForecast(g);
}
// Événements des `span` prochains jours (aujourd'hui compris), triés.
export function upcoming(S, span = 14) {
  const out = [];
  for (let n = 0; n < span; n++) {
    const d = dayAfter(S, n);
    if (d.day === 1 && n > 0) out.push({ n, d, ic: '🍂', t: 'Début ' + DE[d.season] });
    if (d.day === M()) out.push({ n, d, ic: '🎉', t: `${FESTIVALS[d.season]} : dernier jour pour les commandes de la fête` });   // 💡
    if (d.wd === 5) out.push({ n, d, ic: '🛌', t: 'Week-end : les habitants ne travaillent pas' });
    for (const e of dayEvents(S, d.season, d.day, d.year)) if (e.ic === '🎂' || e.mine || Object.values(FETES).some(F => F.i === e.ic)) out.push({ n, d, ...e });   // 27/11 (lot 12) : anniversaires et rendez-vous
  }
  return out;
}

// 27/11 (lot 12, [29]) : le calendrier de l'année — anniversaires, événements, rendez-vous qu'on se note soi-même (S.agenda).
export const AGENDA_MAX = 60, AGENDA_LEN = 60;
export function dayEvents(S, season, day, year = S.year || 1) {
  const out = [];
  for (const [id, [s0, d0]] of Object.entries(BIRTHDAYS)) if (s0 === season && d0 === day) out.push({ ic: '🎂', t: 'Anniversaire de ' + NAMES[id] });
  if (day === 1) out.push({ ic: '🍂', t: 'Début ' + DE[season] });
  if (day === M()) out.push({ ic: '🎉', t: FESTIVALS[season] });
  for (const F of Object.values(FETES)) if (F.pret && F.saison === season && F.jour === day) out.push({ ic: F.i, t: F.n });   // 04/12 (patch 0.7) : fêtes de l'année
  (S.agenda || []).forEach((a, i) => { if (a.season === season && a.day === day && (!a.year || a.year === year)) out.push({ ic: '📌', t: a.t, mine: true, i }); });
  return out;
}
export function addAgenda(S, season, day, text, year = null) {
  const t = String(text || '').trim().slice(0, AGENDA_LEN);
  if (!t || season < 0 || season > 3 || day < 1 || day > M()) return false;
  S.agenda ||= []; if (S.agenda.length >= AGENDA_MAX) return false;
  S.agenda.push({ season, day, t, ...(year ? { year } : {}) }); return true;
}
export function removeAgenda(S, i) { if (!S.agenda || !S.agenda[i]) return false; S.agenda.splice(i, 1); return true; }
