// Fenêtre des parties : nouvelle partie (solo, créer à plusieurs, rejoindre avec un code) et « Mes parties ».
import { gameLabel, normCode, deleteQuestion, openGameLabel } from '../net/games.js';

export function createGamesPanel({ audio, online, onPick, onDelete = async () => {}, listGames = async () => [] }) {
  const ov = document.createElement('div');
  ov.id = 'ovGames'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box"><div class="row" style="justify-content:space-between;margin:0"><h2 id="gpTitle"></h2><button id="gpClose" aria-label="Fermer">✕</button></div><div id="gpBody"></div></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector('#gpBody'), close = () => ov.classList.remove('on');
  ov.querySelector('#gpClose').onclick = () => { audio.play('ui'); close(); };
  const fmt = t => t ? new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'jamais sauvegardée';
  function showNew() {
    ov.querySelector('#gpTitle').textContent = '🌱 Nouvelle partie';
    const on = online();
    body.innerHTML = `<div class="gp-list">
      <button class="primaire" data-k="solo">🧑‍🌾 Partie solo<small>Ta ferme, rien qu'à toi${on ? ' (sauvegardée en ligne)' : ''}</small></button>
      <button data-k="create" ${on ? '' : 'disabled'}>👥 Créer une partie à plusieurs<small>Tu reçois un code à envoyer à tes amis (4 joueurs max)</small></button>
      <button data-k="browse" ${on ? '' : 'disabled'}>📂 Rejoindre une partie<small>Voir les parties ouvertes, ou entrer un code</small></button>
      <div class="gp-join"><input id="gpCode" placeholder="Code : FERME-XXXX" maxlength="12" autocomplete="off" ${on ? '' : 'disabled'}><button data-k="join" ${on ? '' : 'disabled'}>🔑 Code</button></div>
      ${on ? '' : '<small class="gp-off">Hors ligne : le jeu à plusieurs n\'est pas disponible ici (version GitHub Pages conseillée).</small>'}</div>`;
    ov.classList.add('on');
  }
  // 26/11 (demande de l'utilisateur) : parcourir les parties ouvertes et rejoindre celle qu'on veut (chacune a son code).
  async function showBrowse() {
    ov.querySelector('#gpTitle').textContent = '📂 Parties à rejoindre'; ov.classList.add('on');
    body.innerHTML = '<div class="gp-list"><small class="gp-off">⏳ Chargement…</small></div>';
    let games = null; try { games = await listGames(); } catch { games = null; }
    if (!ov.classList.contains('on')) return;
    body.browse = games || [];
    body.innerHTML = '<div class="gp-list">' + (games == null ? '<small class="gp-off">Liste indisponible.</small>'
      : games.length ? games.map((x, i) => `<button data-b-i="${i}">${openGameLabel(x)}<small>créée ${fmt(x.at)}</small></button>`).join('')
        : '<small class="gp-off">Aucune partie ouverte pour l’instant. Crée-en une !</small>')
      + `<div class="gp-join"><input id="gpCode2" placeholder="Code : FERME-XXXX" maxlength="12" autocomplete="off"><button data-k="join2">🔑 Rejoindre par code</button></div>`
      + `<button data-k="refresh">🔄 Rafraîchir</button><button data-k="new2">◀ Retour</button></div>`;
  }
  function showList(games) {
    ov.querySelector('#gpTitle').textContent = '📂 Mes parties';
    body.innerHTML = '<div class="gp-list">' + (games.length ? games.map((x, i) => `<div class="gp-row"><button data-i="${i}" class="${i ? '' : 'primaire'}">${gameLabel(x)}<small>${x.offline ? 'Sur cet appareil · ' : ''}${fmt(x.at)}</small></button><button class="gp-del" data-del="${i}" aria-label="Supprimer cette partie">🗑️</button></div>`).join('') : '<small class="gp-off">Aucune partie pour l’instant.</small>') + '</div>';
    body.onclickGames = games; ov.classList.add('on');
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    audio.play('ui');
    if (b.dataset.bI != null) { const x = body.browse[+b.dataset.bI]; close(); onPick({ kind: 'join', code: x.code }); return; }
    if (b.dataset.k === 'browse') { showBrowse(); return; }
    if (b.dataset.k === 'refresh') { showBrowse(); return; }
    if (b.dataset.k === 'new2') { showNew(); return; }
    if (b.dataset.k === 'join2') { const code = normCode(body.querySelector('#gpCode2').value); if (!code) { body.querySelector('#gpCode2').focus(); return; } close(); onPick({ kind: 'join', code }); return; }
    if (b.dataset.i != null) { close(); onPick({ kind: 'continue', game: body.onclickGames[+b.dataset.i] }); return; }
    if (b.dataset.del != null) { // lot 8 : validation « Supprimer cette partie ? » pour toutes les parties
      const gm = body.onclickGames[+b.dataset.del], all = body.onclickGames, Q = deleteQuestion(gm);
      body.innerHTML = `<div class="gp-list"><p style="margin:6px 0"><b>${Q.q}</b><br>${gameLabel(gm)}</p><small class="gp-off">${Q.note}</small><div class="row"><button data-no="1">Annuler</button><button class="primaire" data-yes="1">🗑️ Supprimer</button></div></div>`;
      body.pending = { gm, all }; return;
    }
    if (b.dataset.no) { showList(body.pending.all); return; }
    if (b.dataset.yes) { const { gm, all } = body.pending; Promise.resolve(onDelete(gm)).then(list => showList(list || all.filter(x => x !== gm))); return; }
    const k = b.dataset.k; if (!k) return;
    if (k === 'join') { const code = normCode(body.querySelector('#gpCode').value); if (!code) { body.querySelector('#gpCode').focus(); return; } close(); onPick({ kind: 'join', code }); return; }
    close(); onPick({ kind: k });
  });
  return { showNew, showBrowse, showList, isOpen: () => ov.classList.contains('on') };
}
