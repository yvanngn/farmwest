// 19/11 : fenêtre du grand panneau de la place : météo (aujourd'hui + 3 jours) et événements à venir.
import { CFG } from '../config.js';
import { ETAL_TEXTS as TX } from '../data/etaltexts.js';
import { WEATHER_LABELS, SEASONS } from '../data/look.js';
import { ensureForecast, upcoming, dayAfter, dayEvents, addAgenda, removeAgenda } from '../systems/calendar.js';
import { genre } from '../core/genre.js';
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export function createCalendarPanel(g, audio) {
  const ov = document.createElement('div');
  ov.id = 'ovCalendar'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box"><div class="row" style="justify-content:space-between;margin:0"><h2>📅 Le grand panneau</h2><button id="calClose" aria-label="Fermer">✕</button></div><div id="calBody"></div></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector('#calBody');
  ov.querySelector('#calClose').onclick = () => { audio.play('ui'); ov.classList.remove('on'); };
  const when = n => n === 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : `${CFG.WEEKDAYS[dayAfter(g.S, n).wd]} ${dayAfter(g.S, n).day}`;
  let view = 'semaine', season = null, pick = null;   // 27/11 (lot 12, [29]) : onglet « Année » (calendrier, anniversaires, mes rendez-vous)
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function week() {
    const S = g.S, fc = ensureForecast(g), days = [S.weather || 'sun', ...fc];
    const meteo = days.map((w, n) => `<div class="cal-day"><small>${n === 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : 'J+' + n}</small><b>${WEATHER_LABELS[w] || w}</b></div>`).join('');
    const ev = upcoming(S).map(e => `<div class="sell-row"><span class="sell-ic">${e.ic}</span><div class="sell-n"><b>${esc(e.t)}</b><small>${when(e.n)} · ${SEASONS[e.d.season]}</small></div></div>`).join('');
    const mk = [0, 1, 2, 3, 4, 5, 6].find(n => dayAfter(S, n).wd === 5);   // 01/12 (patch 0.4.0) : le jour de marché
    const mkH = mk != null ? `<div class="sell-row"><span class="sell-ic">🎪</span><div class="sell-n"><b>${esc(TX.marcheCal)}</b><small>${when(mk)}</small></div></div>` : '';
    return `<h4>Météo</h4><div class="cal-meteo">${meteo}</div><h4>À venir</h4>${mkH}${ev || (mkH ? '' : '<p class="info">Rien de prévu.</p>')}`;
  }
  function year() {
    const S = g.S, se = season ?? (S.season || 0), M = CFG.MONTH_DAYS;
    let h = `<div class="cal-seasons">${SEASONS.map((n, i) => `<button data-se="${i}" class="${i === se ? 'on' : ''}">${n}</button>`).join('')}</div><div class="cal-grid">`;
    for (let d = 1; d <= M; d++) { const ev = dayEvents(S, se, d), today = se === S.season && d === S.day;
      h += `<button class="cal-cell${today ? ' today' : ''}${pick === d ? ' pick' : ''}" data-d="${d}"><small>${d}</small><span>${ev.map(e => e.ic).join('')}</span></button>`; }
    h += '</div>';
    if (pick) { const ev = dayEvents(S, se, pick);
      h += `<h4>${pick} · ${SEASONS[se]}</h4>` + ev.map(e => `<div class="sell-row"><span class="sell-ic">${e.ic}</span><div class="sell-n"><b>${esc(e.t)}</b></div>${e.mine ? `<button data-del="${e.i}">🗑️</button>` : ''}</div>`).join('')
        + `<div class="row"><input id="calTxt" maxlength="60" placeholder="${genre('Mon rendez-vous (ex. : aller pêcher avec Rouky)', S)}"><button id="calAdd">📌 Noter</button></div>`; }
    else h += '<p class="info">Touche un jour pour voir ce qui s’y passe ou noter ton propre rendez-vous.</p>';
    return h;
  }
  function render() {
    const S = g.S;
    body.innerHTML = `<p class="info">${CFG.WEEKDAYS[dayAfter(S, 0).wd]} ${S.day} · ${SEASONS[S.season]} · an ${S.year || 1}</p><div class="cal-tabs"><button data-v="semaine" class="${view === 'semaine' ? 'on' : ''}">🌤️ Cette semaine</button><button data-v="annee" class="${view === 'annee' ? 'on' : ''}">📅 L’année</button></div>` + (view === 'annee' ? year() : week());
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const S = g.S, se = season ?? (S.season || 0);
    if (b.dataset.v) { view = b.dataset.v; pick = null; }
    else if (b.dataset.se) { season = +b.dataset.se; pick = null; }
    else if (b.dataset.d) pick = +b.dataset.d;
    else if (b.dataset.del) removeAgenda(S, +b.dataset.del);
    else if (b.id === 'calAdd') { const t = body.querySelector('#calTxt').value; if (addAgenda(S, se, pick, t)) { audio.play('ui'); g.bus.emit('toast', MSG.calendarPanel.estNote); } }
    else return;
    render();
  });
  function open() { view = 'semaine'; season = null; pick = null; render(); ov.classList.add('on'); }
  return { open };
}
