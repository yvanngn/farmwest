import { CFG } from '../config.js';

// r ∈ [0,1) — injecté pour les tests.
// 04/12 (météo vivante) : + la sécheresse en été, plus d'orages en été, la neige en hiver (et parfois une tempête de neige).
export function rollWeather(season, r) {
  if (season === 3) return r < 0.4 ? 'snow' : r < 0.7 ? 'cloud' : r < 0.95 ? 'sun' : 'storm';
  if (season === 1) return r < 0.4 ? 'sun' : r < 0.55 ? 'cloud' : r < 0.7 ? 'rain' : r < 0.82 ? 'storm' : 'drought';
  return r < 0.5 ? 'sun' : r < 0.7 ? 'cloud' : r < 0.92 ? 'rain' : 'storm';
}

export const isWet = w => w === 'rain' || w === 'storm';

// Assombrissement de l'écran (0 → 1) selon l'heure et la météo.
export function darkness(S) {
  const night = S.minute > 1080 ? Math.min(0.5, (S.minute - 1080) / 480) : S.minute < 420 ? 0.3 : 0;
  return night + (S.weather === 'storm' ? 0.2 : (S.weather === 'rain' || S.weather === 'cloud') ? 0.1 : 0);
}

// Farmwest (7g) : étalonnage selon l'heure — lumière dorée le matin, chaude à midi, orangée puis rose le soir.
// Renvoie [r, g, b, a] à poser par-dessus la scène (a = 0 : rien).
export function timeTint(minute, weather = 'sun') {
  const covered = weather === 'rain' || weather === 'storm' || weather === 'snow' ? .4 : weather === 'cloud' ? .7 : weather === 'drought' ? 1.6 : 1;   // 04/12 : la sécheresse, écrasante
  if (minute >= 360 && minute < 540) return [255, 196, 110, .13 * (1 - (minute - 360) / 180) * covered];        // 6 h → 9 h : matin doré
  if (minute >= 540 && minute < 960) return [255, 214, 150, .035 * covered];                                     // journée : soleil de l'Ouest
  if (minute >= 960 && minute < 1170) { const k = Math.sin((minute - 960) / 210 * Math.PI); return [255, minute < 1080 ? 150 : 110, minute < 1080 ? 70 : 110, .17 * k * covered]; }   // 16 h → 19 h 30 : orangé puis rose
  return [0, 0, 0, 0];
}
// Ombres portées selon l'heure : décalage horizontal (px) et étirement — vers l'ouest le matin, vers l'est le soir.
export function sunShadow(minute) {
  if (minute < 360 || minute > 1170) return { dx: 0, sx: 1 };
  const k = (minute - 765) / 405;   // -1 à 6 h, 0 vers 12 h 45, +1 à 19 h 30
  return { dx: Math.round(k * 4), sx: 1 + Math.abs(k) * .5 };
}

export const isNight = S => S.minute >= CFG.NIGHT_FROM;

// 04/12 (demande de l'utilisateur) : météo vivante. Chaque matin, le temps du jour agit sur les cultures qui poussent :
//   pluie : arrosées, elles prennent de l'avance ; orage : de l'avance aussi, mais la grêle en couche quelques-unes ;
//   sécheresse : elles prennent du retard ; neige : les cultures qui ne sont pas d'hiver prennent du retard.
// (Les routines des habitants changent aussi : src/systems/social.js, routineSteps.) 💡 valeurs proposées par Claude.
export const METEO_CULTURES = { rain: .25, storm: .25, drought: -.35, snow: -.5 };   // avance (+) ou retard (−), en part du temps de pousse
export const GRELE = .1;   // part des cultures couchées par l'orage
export function meteoCultures(g, CROPS, saisonDe = () => null) {
  const S = g.S, k = METEO_CULTURES[S.weather]; if (k == null) return null;
  const now = g.now(), res = { avance: 0, retard: 0, perdues: 0 };
  for (const key of Object.keys(S.plots || {})) {
    const p = S.plots[key], C = CROPS[p.crop]; if (!C || C.tree && p.adulte) continue;
    const ripe = (now - p.t0) / 1000 >= C.grow; if (ripe) continue;
    if (S.weather === 'storm' && g.rnd() < GRELE) { delete S.plots[key]; res.perdues++; continue; }
    if (S.weather === 'snow' && saisonDe(p.crop) === 3) continue;   // les légumes d'hiver ne craignent pas la neige
    p.t0 -= k * C.grow * 1000; if (k > 0) res.avance++; else res.retard++;
  }
  return res;
}
export const isDry = w => w === 'drought';
