// Lot 8 : transition de la nuit quand on dort — l'énergie remonte sous nos yeux, le héros fait un rêve
// (ou une prémonition), puis la partie est sauvegardée automatiquement. Touchez pour passer.
import { ITEMS } from '../data/items.js';
import { AGENDA_TXT as AT } from '../data/agenda.js';   // 25/12
import { ETAL_TEXTS as TX, fill } from '../data/etaltexts.js';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const itemName = id => (ITEMS[id] && ITEMS[id].n) || id;
export function createNight({ audio, save }) {
  const ov = document.createElement('div');
  ov.id = 'ovNight';
  ov.innerHTML = '<div class="nuit-ciel"></div><div class="nuit-box"><div class="nuit-lune">🌙</div><p class="nuit-reve"></p>'
    + '<div class="nuit-nrj"><span>⚡</span><div class="nuit-barre"><i></i></div><b></b></div><div class="nuit-ventes" hidden></div><div class="nuit-carnet" hidden></div><small class="nuit-save"></small></div>';
  document.body.appendChild(ov);
  const lune = ov.querySelector('.nuit-lune'), reve = ov.querySelector('.nuit-reve'), bar = ov.querySelector('.nuit-barre i'), val = ov.querySelector('.nuit-nrj b'), sv = ov.querySelector('.nuit-save'), ventes = ov.querySelector('.nuit-ventes');
  let timers = [], raf = 0, busy = false;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  function close() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); ov.classList.remove('on'); busy = false; }
  ov.addEventListener('pointerdown', () => { if (busy && ov.dataset.ready) { finish(); } });
  let finish = () => {};
  function show(n) {
    close(); busy = true; delete ov.dataset.ready;
    reve.textContent = ''; sv.textContent = ''; ov.classList.add('on'); ov.classList.toggle('dehors', !!n.dehors); lune.textContent = n.dehors ? '😴' : '🌙';   // 21/12 : endormi dehors
    // 22/11 : le coursier de nuit apporte l'argent de l'étal — total et détail des ventes
    { const C = ov.querySelector('.nuit-carnet'), B = n.bilan || [], A = n.demain || []; C.hidden = !B.length && !A.length;   // 25/12 : ta journée, et ce qui t'attend demain
      C.innerHTML = (B.length ? `<h3>${esc(AT.bilanTitre)}</h3><p>${B.map(esc).join(' · ')}</p>` : '') + (A.length ? `<h3>${esc(AT.titreDemain)}</h3><ul>${A.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''); }
    const P = n.paid; ventes.hidden = !P;
    if (P) { const rows = P.sales.map(x => `<li><span>${esc(x.who)} : ${x.n} × ${esc(itemName(x.id))}</span><b>+${x.v} $</b></li>`).join('');
      ventes.innerHTML = `<h3>🌙 Franck, le coursier de nuit, est passé</h3><p>Tes ventes à l'étal : <b class="nuit-total">+${P.total} $</b></p><ul>${rows}</ul>${P.best ? `<p>${esc(fill(TX.nuitClient, { who: P.best }))} · ${esc(fill(TX.nuitStar, { objet: itemName(P.star) }))}</p>` : ''}`; }
    const t0 = performance.now(), D = 2600, pct = v => Math.round(100 * v / (n.max || 100));
    const step = now => {   // l'énergie remonte doucement
      const k = Math.min(1, (now - t0) / D), e = Math.round(n.from + (n.to - n.from) * (1 - (1 - k) ** 2));
      bar.style.width = pct(e) + '%'; val.textContent = e + ' / ' + n.max;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    let i = 0; const txt = n.dehors ? n.dream : '« ' + n.dream + ' »';
    later(500, function type() { reve.textContent = txt.slice(0, ++i); if (i < txt.length) timers.push(setTimeout(type, 28)); });
    later(1200, () => { ov.dataset.ready = 1; });
    finish = async () => {
      if (!busy) return; timers.forEach(clearTimeout); timers = []; reve.textContent = txt;
      cancelAnimationFrame(raf); bar.style.width = pct(n.to) + '%'; val.textContent = n.to + ' / ' + n.max;
      sv.textContent = '💾 Sauvegarde…';
      try { await save(); sv.textContent = '✔ Partie sauvegardée'; } catch { sv.textContent = '⚠️ Sauvegarde impossible'; }
      audio && audio.play('save');
      setTimeout(close, 900);
    };
    later(Math.max(P ? 7000 : 4200, 1800 + txt.length * 28 + 1200), () => finish());   // un peu plus long s'il y a des ventes à lire
  }
  return { show, isOpen: () => ov.classList.contains('on') };
}
