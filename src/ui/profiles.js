import { CLAVIER_TXT } from '../data/clavier.js';
// 28/11 : écran « Qui joue ? » (profils façon Netflix). Le profil EST le compte : nom + avatar + code PIN (obligatoire, choisi à la création), sur le serveur.
// - Les profils existants sont listés pour tous (plus de code famille).
// - Un ami sans code peut créer son profil et jouer.
// - Le code PIN n'est demandé que sur un appareil qui ne connaît pas encore le profil (le jeton de l'appareil est gardé ici).
import { drawChar, DEFAULT_SKIN } from '../render/sprites.js';
import { AVATARS, avatarEmoji } from '../data/avatars.js';

import { rd, wr, TOKENS_KEY, savedProfile, forgetProfile, rememberProfile, tokenOf } from '../net/server.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function createProfiles({ getApi, storage = globalThis.localStorage, onChosen, onSkip = null }) {
  const ov = document.createElement('div'); ov.id = 'ovProfils'; ov.className = 'overlay'; document.body.appendChild(ov);
  let view = 'list', list = [], err = '', choice = 'look', pinFor = null, pins = null, fresh = false;   // fresh : le nom reçoit le curseur seulement à l'ouverture du formulaire (pas quand on choisit l'avatar)
  const api = () => getApi();
  const tile = p => {
    const em = avatarEmoji(p.avatar), L = p.look && p.look.skin;
    return `<button class="pf-tile" data-uid="${esc(p.id)}"><span class="pf-av">${em ? `<i>${em}</i>` : L ? `<canvas width="72" height="100" data-look="${esc(JSON.stringify(p.look))}"></canvas>` : '<i>🧑‍🌾</i>'}</span><b>${esc(p.name)}</b>${p.pin ? '<small>🔒</small>' : ''}</button>`;
  };
  function paint() {   // dessine les personnages des tuiles « look »
    for (const cv of ov.querySelectorAll('canvas[data-look]')) { try { const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false; drawChar(c, 12, 27, JSON.parse(cv.dataset.look), 0, 0, 0); } catch { /* tuile sans dessin */ } }
  }
  function render() {
    const msg = err ? `<p class="pf-err">${esc(err)}</p>` : '';
    if (view === 'del') {
      ov.innerHTML = `<div class="box pf"><h2>🗑️ Supprimer le profil</h2><p>Supprimer <b>${esc(pinFor.name)}</b> efface aussi ses parties, sa ferme et ses sauvegardes. Entre son code PIN pour confirmer.</p>
        <input id="pfPinDel" type="text" class="masque" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off">${msg}
        <div class="pf-row"><button class="primaire" id="pfDelOk">Supprimer définitivement</button><button id="pfBack">Annuler</button></div></div>`;
    } else if (view === 'pins') {
      ov.innerHTML = `<div class="box pf"><h2>🔑 Codes PIN</h2>${pins ? `<div class="pf-pins">${pins.map(x => `<p><b>${esc(x.name)}</b> : ${x.pin ? esc(x.pin) : '—'}</p>`).join('') || '<p>Aucun profil.</p>'}</div>` : '<p>⏳ Recherche…</p>'}${msg}
        <div class="pf-row"><button class="primaire" id="pfBack2">Fermer</button></div></div>`;
    } else if (view === 'pin') {
      ov.innerHTML = `<div class="box pf"><h2>🔒 Code PIN</h2><p>Entre le code à 4 chiffres de <b>${esc(pinFor.name)}</b> (demandé une seule fois sur cet appareil).</p>
        <input id="pfPin" type="text" class="masque" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" autofocus>${msg}
        <div class="pf-row"><button class="primaire" id="pfOk">Entrer</button><button id="pfBack">Retour</button></div><p><button id="pfDel">🗑️ Supprimer ce profil</button></p></div>`;
    } else if (view === 'create') {
      ov.innerHTML = `<div class="box pf"><h2>➕ Nouveau profil</h2>
        <input id="pfName" maxlength="14" placeholder="Ton pseudo" autocomplete="off" data-kb="${CLAVIER_TXT.pseudo}">
        <p class="pf-lab" id="pfAvLab">Ton avatar</p>
        <div class="pf-avs"><button data-av="look" class="${choice === 'look' ? 'on' : ''}" title="Mon personnage">🧑‍🌾<small>Mon personnage</small></button>${AVATARS.map(a => `<button data-av="${a.id}" class="${choice === a.id ? 'on' : ''}">${a.e}</button>`).join('')}</div>
        <p class="pf-lab">Ton code PIN à 4 chiffres (demandé seulement sur un nouvel appareil)</p>
        <input id="pfNewPin" type="text" class="masque" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="4 chiffres" required autocomplete="off" data-kb="${CLAVIER_TXT.pin}">${msg}
        <div class="pf-row"><button class="primaire" id="pfCreate">Créer et jouer</button><button id="pfBack">Retour</button></div></div>`;
    } else {
      ov.innerHTML = `<div class="box pf"><h2>Qui joue ?</h2>
        ${list.length ? `<div class="pf-grid">${list.map(tile).join('')}</div>` : ''}
${msg}
        <div class="pf-row"><button class="primaire" id="pfNew">➕ Nouveau profil</button>${onSkip ? '<button id="pfSkip">Jouer sans profil</button>' : ''}</div></div>`;
    }
    paint(); setTimeout(() => { if (view === 'create' && !err) { if (fresh) ov.querySelector('#pfName')?.focus({ preventScroll: true }); } else ov.querySelector('input')?.focus({ preventScroll: true }); fresh = false; ov.querySelector('.pf-err')?.scrollIntoView({ block: 'center' }); }, 50);
  }
  async function load() {   // la liste (si le code famille est bon, ou s'il n'y en a pas)
    try { list = await api().req('profiles_list'); err = ''; } catch (e) { list = []; err = ''; }
    render();
  }
  async function done(p) { rememberProfile(storage, p); ov.classList.remove('on'); onChosen(p); }
  async function open(p, pin) {
    try { done(await api().req('profile_open', { uid: p.id, pin, token: tokenOf(storage, p.id) })); }
    catch (e) { if (p.pin && /PIN/.test(e.message) && pin === undefined) { pinFor = p; view = 'pin'; err = ''; } else err = e.message; render(); }
  }
  ov.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.uid) return open(list.find(x => x.id === b.dataset.uid));
    if (b.dataset.av) { choice = b.dataset.av; const n = ov.querySelector('#pfName').value, pn = ov.querySelector('#pfNewPin').value; render(); ov.querySelector('#pfName').value = n; ov.querySelector('#pfNewPin').value = pn; return; }
    if (b.id === 'pfNew') { view = 'create'; err = ''; fresh = true; return render(); }
    if (b.id === 'pfBack2') { ov.classList.remove('on'); return; }
    if (b.id === 'pfBack') { view = 'list'; err = ''; return render(); }
    if (b.id === 'pfSkip') { ov.classList.remove('on'); return onSkip && onSkip(); }
    if (b.id === 'pfDel') { view = 'del'; err = ''; return render(); }
    if (b.id === 'pfDelOk') {
      try {
        await api().req('profile_delete', { uid: pinFor.id, pin: ov.querySelector('#pfPinDel').value });
        try { const t = rd(storage, TOKENS_KEY, {}); delete t[pinFor.id]; wr(storage, TOKENS_KEY, t); const cur = savedProfile(storage); if (cur && cur.uid === pinFor.id) forgetProfile(storage); } catch { /* rien */ }
        view = 'list'; err = ''; pinFor = null; return load();
      } catch (er) { err = er.message; return render(); }
    }
    if (b.id === 'pfOk') return open(pinFor, ov.querySelector('#pfPin').value);
    if (b.id === 'pfCreate') {
      const name = ov.querySelector('#pfName').value.trim(), pin = ov.querySelector('#pfNewPin').value.trim();
      if (!name) { err = 'Donne un nom à ton profil.'; return render(); }
      if (!/^\d{4}$/.test(pin)) { err = 'Choisis un code PIN à 4 chiffres.'; return render(); }
      try { done(await api().req('profile_create', { name, avatar: choice, pin })); } catch (er) { err = er.message; render(); }
    }
  });
  ov.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target && e.target.id === 'pfName') { e.preventDefault(); ov.querySelector('#pfNewPin')?.focus(); return; }   // 29/11 : Entrée sur le nom passe au code PIN, sans valider
    if (e.target && e.target.id === 'pfNewPin') {   // 03/12 (l'utilisateur) : après le code, on choisit l'avatar (le clavier se ferme)
      e.preventDefault(); e.target.blur(); const L = ov.querySelector('#pfAvLab'), A = ov.querySelector('.pf-avs');
      if (L) { L.textContent = CLAVIER_TXT.avatar; L.classList.add('pf-etape'); } A?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    ov.querySelector('.primaire')?.click();
  });
  async function showPins(magic) {   // 29/11 : mode god : retrouver le code PIN d'un joueur qui l'a oublié
    view = 'pins'; pins = null; err = ''; ov.classList.add('on'); render();
    try { pins = await api().req('profiles_pins', { magic }); } catch (e) { pins = []; err = e.message; }
    render();
  }
  const askDelete = p => { pinFor = p; view = 'del'; err = ''; ov.classList.add('on'); render(); };   // 29/11 : depuis les Réglages
  return { showPins, askDelete, open() { view = 'list'; err = ''; ov.classList.add('on'); render(); return load(); }, close() { ov.classList.remove('on'); } };
}
