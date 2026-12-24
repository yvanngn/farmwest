import { AIDE } from '../data/aide.js';
// Menu ⚙ : musique et bruitages réglés séparément (couper, volume, pourcentage), mémorisés.
import { $ } from './dom.js';
import { setVolume, toggle } from '../audio/settings.js';
import { ORIENTS, getOrient, setOrient, goFullscreen, exitFullscreen } from './screen.js';
import { toast } from './dom.js';
import { ADMIN, setAdmin, checkCode, isTester } from '../systems/admin.js';
export const adminSaved = () => { try { return localStorage.getItem('ferme_admin') === '1'; } catch { return false; } };

const CH = [
  { k: 'music', label: 'Musique', on: '🎵', off: '🔇' },
  { k: 'sfx', label: 'Bruitages', on: '🔔', off: '🔕' }
];

// Zoom : nombre de cases visibles sur le petit côté de l'écran (mémorisé sur cet appareil).
export const ZOOMS = { 9: 'Proche', 12: 'Normal', 15: 'Loin', 20: 'Très loin' };   // 16/11 : un niveau de plus
// Taille des pixels pour chaque niveau : chaque niveau montre vraiment plus loin que le précédent
// (avant, l'arrondi donnait parfois la même taille pour « Loin » et « Très loin »).
export function zoomScale(minSide, zoom, T = 16) {
  let prev = Infinity, s = 1;
  for (const z of Object.keys(ZOOMS).map(Number).sort((a, b) => a - b)) { s = Math.max(1, Math.min(8, Math.round(minSide / (T * z)), prev === Infinity ? 8 : prev - 1)); if (z >= zoom) return s; prev = s; }
  return s;
}
export const ZOOM_DEFAULT = 15;   // 17/11 : « Loin » par défaut (demande de l'utilisateur)
const ZOOM_KEY = 'ferme_zoom_v2';   // 17/11 : nouvelle clé → tout le monde repart sur « Loin »
export function getZoom() { try { const v = +localStorage.getItem(ZOOM_KEY); return ZOOMS[v] ? v : ZOOM_DEFAULT; } catch { return ZOOM_DEFAULT; } }
// 19/11 : économie d'énergie (téléphone qui chauffe) : 30 images/s en permanence et résolution réduite.
const ECO_KEY = 'ferme_eco';
export function getEco() { try { return localStorage.getItem(ECO_KEY) === '1'; } catch { return false; } }
// 25/11 : outil choisi automatiquement (par défaut) ou à la main
const AUTO_KEY = 'ferme_outil_auto';
export function getAutoTools() { try { return localStorage.getItem(AUTO_KEY) !== '0'; } catch { return true; } }
function setAutoTools(g, v) { try { localStorage.setItem(AUTO_KEY, v ? '1' : '0'); } catch {} g.autoTools = v; g.bus.emit('inv'); }   // (la barre du bas change : objets ou outils)
function setEco(v) { try { localStorage.setItem(ECO_KEY, v ? '1' : '0'); } catch {} window.dispatchEvent(new Event('ferme-zoom')); }
function setZoom(v) { try { localStorage.setItem(ZOOM_KEY, v); } catch {} window.dispatchEvent(new Event('ferme-zoom')); }
import { versionLabel } from '../version.js';
import { getStatsAnon, setStatsAnon } from '../net/rapports.js';   // 04/12 (chantier 5)
import { TAILLES_TEXTE, getTexte, setTexte, getVib, setVib, getAnimReduites, setAnimReduites, getGaucher, setGaucher, getVoix, setVoix, getContraste, setContraste } from './confort.js';   // 04/12 (chantier 4, U4)
import { localKey } from '../net/save.js';
export function createSettingsPanel(audio, g) {
  const body = $('#setBody');
  function render() {
    const s = audio.settings;
    body.innerHTML = CH.map(c => `
      <div class="reglage">
        <button data-mute="${c.k}" aria-label="Couper ${c.label}">${s[c.k].on && s[c.k].vol > 0 ? c.on : c.off}</button>
        <label for="vol-${c.k}">${c.label}</label>
        <input id="vol-${c.k}" type="range" min="0" max="100" value="${Math.round(s[c.k].vol * 100)}" data-vol="${c.k}">
        <span class="pct">${s[c.k].on ? Math.round(s[c.k].vol * 100) : 0} %</span>
      </div>`).join('') + `
      ${g.inGame ? '<div class="row" style="justify-content:center"><button data-save="1" class="primaire">💾 Sauvegarder</button><button data-totitle="1">🏠 Revenir au menu principal</button></div><div class="row" style="justify-content:center"><button data-refresh="1">🔄 Rafraîchir l’affichage</button><button data-reload="1">♻️ Recharger le jeu</button></div>' : ''}
      <p class="info" style="text-align:center;opacity:.7">Farmwest ${versionLabel()}</p>
      <div class="ecran"><b>📱 Écran</b>
        <div class="row">${Object.entries(ORIENTS).map(([k, v]) => `<button data-orient="${k}" class="${getOrient() === k ? 'on' : ''}">${v}</button>`).join('')}</div>
        <div class="row"><button data-fs="1" class="primaire">⛶ Plein écran</button>${document.fullscreenElement ? '<button data-fs="0">Quitter</button>' : ''}</div>
        <div class="row"><span>🛠️ Outil choisi tout seul</span><button data-auto="1" class="${getAutoTools() ? 'on' : ''}">Oui</button><button data-auto="0" class="${getAutoTools() ? '' : 'on'}">Non</button></div>
        <div class="row"><span>🔋 Économie d'énergie</span><button data-eco="1" class="${getEco() ? 'on' : ''}">Oui</button><button data-eco="0" class="${getEco() ? '' : 'on'}">Non</button></div>
        <div class="row"><span>🔍 Zoom</span>${Object.entries(ZOOMS).map(([k, v]) => `<button data-zoom="${k}" class="${getZoom() === +k ? 'on' : ''}">${v}</button>`).join('')}</div>
        <small>${AIDE.orientNote}</small></div>
      <div class="ecran"><b>♿ Confort</b>
        <div class="row"><span>🔠 Taille du texte</span>${Object.entries(TAILLES_TEXTE).map(([k, v]) => `<button data-texte="${k}" class="${getTexte() === k ? 'on' : ''}">${v}</button>`).join('')}</div>
        <div class="row"><span>📳 Vibrations</span><button data-vib="1" class="${getVib() ? 'on' : ''}">Oui</button><button data-vib="0" class="${getVib() ? '' : 'on'}">Non</button></div>
        <div class="row"><span>🎞️ Animations réduites</span><button data-anim="1" class="${getAnimReduites() ? 'on' : ''}">Oui</button><button data-anim="0" class="${getAnimReduites() ? '' : 'on'}">Non</button></div>
        <div class="row"><span>🫲 Gaucher (joystick à droite)</span><button data-gaucher="1" class="${getGaucher() ? 'on' : ''}">Oui</button><button data-gaucher="0" class="${getGaucher() ? '' : 'on'}">Non</button></div>
        <div class="row"><span>🔊 Lire les bulles à voix haute</span><button data-voix="1" class="${getVoix() ? 'on' : ''}">Oui</button><button data-voix="0" class="${getVoix() ? '' : 'on'}">Non</button></div>
        <div class="row"><span>👁️ Repères renforcés</span><button data-contraste="1" class="${getContraste() ? 'on' : ''}">Oui</button><button data-contraste="0" class="${getContraste() ? '' : 'on'}">Non</button></div>${g.S && !(g.S.game && g.S.game.mode === 'multi') ? `
        <div class="row"><span>🍃 Sans pression (pas de fatigue, pas de nuit forcée)</span><button data-zen="1" class="${g.S.zen ? 'on' : ''}">Oui</button><button data-zen="0" class="${g.S.zen ? '' : 'on'}">Non</button></div>` : ''}
        <div class="row"><span>📊 Statistiques anonymes (pour équilibrer le jeu)</span><button data-stan="1" class="${getStatsAnon() ? 'on' : ''}">Oui</button><button data-stan="0" class="${getStatsAnon() ? '' : 'on'}">Non</button></div></div>
      ${g.inGame ? `<div class="ecran"><b>💾 Sauvegardes</b><small>Le serveur garde les 5 dernières journées de ta partie : tu peux revenir à l’une d’elles (la version actuelle est mise de côté). Tu peux aussi exporter ta partie dans un fichier.</small>
        <div class="row"><button data-hist="1">🕘 Anciennes versions</button><button data-export="1">📤 Exporter ma partie</button>${g.S.game && g.S.game.mode === 'multi' ? '' : '<label class="bouton" style="cursor:pointer">📥 Importer<input type="file" accept=".json,application/json" data-import="1" hidden></label>'}</div><div id="histList"></div></div>` : ''}
      ${g.inGame ? `<div class="ecran"><b>🐞 Signaler un bug</b><small>Dis ce qui s’est passé : une capture de l’écran, l’endroit où tu es et l’état de la partie partent avec ton message.</small>
        <textarea id="bugTxt" rows="3" maxlength="2000" style="width:100%;margin:6px 0" placeholder="Ce qui ne va pas…"></textarea><div class="row"><button data-bug="1" class="primaire">🐞 Envoyer</button><span id="bugMsg" class="info"></span></div></div>` : ''}
      ${(() => { try { return g.S.game && localStorage.getItem(localKey(g.S.game.id) + ':conflit') ? `<div class="ecran"><b>📥 Version de secours</b><div class="row"><span>Une autre version de ta partie a été mise de côté (jouée hors ligne ici et ailleurs).</span><button data-conflit="1">Récupérer</button></div></div>` : ''; } catch { return ''; } })()}
      <div class="ecran"><b>👤 Mon profil</b><div class="row"><span>Supprime ton profil, ses parties et sa ferme (confirmation par ton code PIN).</span><button data-delprof="1">🗑️ Supprimer mon profil</button></div></div>
      <div class="ecran"><b>🛠️ Mode god</b>
        <div class="row">${ADMIN.on ? '<span>Activé : outils et passages, vitesse ×3, menu 🧭.</span><button data-restart="1">🔄 Recommencer ma partie</button><button data-pins="1">🔑 Codes PIN</button><button data-admin="0">Désactiver</button>'
          : '<input id="admCode" type="text" class="masque" placeholder="Mot magique" autocomplete="off" style="width:9em"><button data-admin="1">Activer</button>'}</div></div>`;
  }
  body.addEventListener('input', e => {
    const k = e.target.dataset.vol; if (!k) return;
    audio.update(s => setVolume(s, k, e.target.value / 100));
    const row = e.target.closest('.reglage'), c = CH.find(x => x.k === k), s = audio.settings[k];
    row.querySelector('.pct').textContent = Math.round(s.vol * 100) + ' %';
    row.querySelector('button').textContent = s.on && s.vol > 0 ? c.on : c.off;
  });
  // 04/12 (I5) : importer une partie exportée (solo seulement : à plusieurs, la partie appartient à tous)
  body.addEventListener('change', e => { const f = e.target.dataset && e.target.dataset.import && e.target.files && e.target.files[0]; if (!f) return;
    f.text().then(t => { const o = JSON.parse(t); if (!o || o.farmwest !== 1 || !o.S || typeof o.S !== 'object') throw new Error('fichier inconnu');
      if (confirm('Charger cette partie (' + (o.S.name || '?') + ', ' + (o.at || '').slice(0, 10) + ') ? La partie actuelle sera mise de côté.')) g.bus.emit('chargerPartie', o.S); })
      .catch(err => toast('⚠️ Import impossible : ' + (err.message || 'fichier illisible'))); });
  body.addEventListener('click', async e => {
    const d = e.target.dataset;
    if (d.orient) { setOrient(d.orient); audio.play('ui'); if (document.fullscreenElement) toast(await goFullscreen(d.orient)); render(); return; }
    if (d.refresh) { audio.play('ui'); g.bus.emit('refreshView'); toast('🔄 Affichage redessiné'); return; }   // 20/11 : si le décor a disparu
    if (d.reload) { g.bus.emit('saveNow'); setTimeout(() => location.reload(), 400); return; }
    if (d.save) { audio.play('ui'); g.bus.emit('saveNow'); return; }   // 20/11
    if (d.totitle) { $('#ovSet').classList.remove('on'); g.bus.emit('toTitle'); return; }
    if (d.zoom) { setZoom(+d.zoom); audio.play('ui'); render(); return; }
    if (d.auto != null) { setAutoTools(g, d.auto === '1'); audio.play('ui'); render(); return; }
    if (d.eco != null) { setEco(d.eco === '1'); audio.play('ui'); render(); return; }
    if (d.texte) { setTexte(d.texte); audio.play('ui'); render(); return; }
    if (d.vib != null) { setVib(d.vib === '1'); audio.play('ui'); render(); return; }
    if (d.anim != null) { setAnimReduites(d.anim === '1'); audio.play('ui'); render(); return; }
    if (d.gaucher != null) { setGaucher(d.gaucher === '1'); audio.play('ui'); render(); return; }   // 25/12 : accessibilité
    if (d.voix != null) { setVoix(d.voix === '1'); audio.play('ui'); render(); return; }
    if (d.contraste != null) { setContraste(d.contraste === '1'); audio.play('ui'); render(); return; }
    if (d.zen != null && g.S) { g.S.zen = d.zen === '1'; audio.play('ui'); render(); return; }
    if (d.hist) { const api = g.getApi && g.getApi(), L = body.querySelector('#histList'); if (!api || !g.S.game) { L.innerHTML = '<p class="info">Hors ligne : l’historique est sur le serveur.</p>'; return; }
      L.innerHTML = '<p class="info">…</p>'; api.req('save_hist', { game: g.S.game.id }).then(H => { L.innerHTML = H.length ? H.map(h => `<div class="row"><span>Jour ${h.jour} · ${new Date(h.saved_at).toLocaleString('fr-FR')}</span><button data-histid="${h.id}">↩️ Revenir</button></div>`).join('') : '<p class="info">Pas encore d’historique.</p>'; }).catch(e => { L.innerHTML = '<p class="info">' + (e.message || 'erreur') + '</p>'; }); return; }
    if (d.histid) { if (!confirm('Revenir à cette version ? La version actuelle sera mise de côté (⚙ → Version de secours).')) return;
      g.getApi().req('save_hist_read', { game: g.S.game.id, id: +d.histid }).then(data => g.bus.emit('chargerPartie', data)).catch(e => toast('⚠️ ' + (e.message || 'erreur'))); return; }
    if (d.export) { try { const blob = new Blob([JSON.stringify({ farmwest: 1, version: versionLabel(), at: new Date().toISOString(), S: g.S })], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'farmwest-' + String(g.S.name || 'partie').replace(/[^a-zA-Z0-9À-ÿ_-]+/g, '_') + '-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } catch { toast('⚠️ Export impossible'); } return; }
    if (d.stan != null) { setStatsAnon(d.stan === '1'); audio.play('ui'); render(); return; }
    if (d.bug) { const t = body.querySelector('#bugTxt'), m = body.querySelector('#bugMsg'); if (!t || !t.value.trim()) { m.textContent = 'Écris d’abord ce qui ne va pas.'; return; }
      audio.play('ui'); m.textContent = 'Envoi…'; $('#ovSet').classList.remove('on'); g.bus.emit('close-menu');   // panneau fermé pendant la capture : on voit le jeu
      setTimeout(() => (g.rapports ? g.rapports.bug(t.value) : Promise.reject(new Error('hors ligne'))).then(() => { t.value = ''; toast('🐞 Merci ! Le rapport est parti.'); }).catch(e => toast('🐞 Pas envoyé (' + (e.message || 'hors ligne') + ') : réessaie connecté.')), 150); return; }
    if (d.fs === '1') { toast(await goFullscreen()); render(); return; }
    if (d.fs === '0') { exitFullscreen(); setTimeout(render, 200); return; }
    if (d.conflit) { if (confirm('Récupérer l’autre version de ta partie ? La version actuelle sera mise de côté à sa place.')) { $('#ovSet').classList.remove('on'); g.bus.emit('restoreConflit'); } return; }
    if (d.restart) { if (confirm('Recommencer entièrement ta partie avec ce compte ? Toute ta progression sera perdue.')) { $('#ovSet').classList.remove('on'); g.bus.emit('restartGame'); } return; }   // 28/11
    if (d.delprof) { $('#ovSet').classList.remove('on'); g.bus.emit('deleteProfile'); return; }   // 29/11
    if (d.pins) { $('#ovSet').classList.remove('on'); g.bus.emit('showPins'); return; }   // 29/11
    if (d.texts) { $('#ovSet').classList.remove('on'); g.bus.emit('open', 'texts'); return; }   // 27/11 (soir)
    if (d.admin) {
      const on = d.admin === '1';
      if (on && !checkCode($('#admCode').value)) { toast('Ce n’est pas le bon mot.'); return; }
      if (on) try { localStorage.setItem('ferme_mot', $('#admCode').value.trim()); } catch {}   // 27/11 (soir) : le mot sert aussi à enregistrer les textes
      setAdmin(g, on);   // 27/11 (soir) : plus gardé d'une session à l'autre
      document.body.classList.toggle('admin', on); toast(on ? '🛠️ Mode god activé' : 'Mode god désactivé'); render(); return;
    }
    const k = d.mute; if (!k) return;
    audio.update(s => toggle(s, k)); render(); audio.play('ui');
  });
  $('#bSetClose').onclick = () => $('#ovSet').classList.remove('on');
  return { open() { render(); $('#ovSet').classList.add('on'); } };
}
