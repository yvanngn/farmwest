// Écran de personnalisation du personnage.
import { $ } from './dom.js';
import { LOOK_OPTS, HAIR_NAMES, BODY_NAMES, BOTTOM_NAMES, WEST_OPTS, HAT_NAMES, YESNO, HERO_SKIN, HERO_EYE, HERO_SHIRT, HERO_OVERALLS } from '../data/look.js';
import { drawChar, HERO_HAIR, DEFAULT_SKIN } from '../render/sprites.js';
import { HERO_OPTS } from '../render/folk.js';
import { PERSO_TEXTS as PT } from '../data/persotexts.js';   // 05/12 : personnalisation avancée
import { CALQ_DEFAUT } from '../render/calques.js';   // 05/12 : essai calques v3
import { GRASS } from '../render/ground.js';

const ROT_L = [2, 3, 1, 0], ROT_R = [3, 2, 0, 1];
export const HERO_MODELS = { h: { '': 'Classique', v: 'Vagabond', r: 'Ranchero' }, f: { '': 'Classique', m: 'Mécano', a: 'Aventurière' } };   // 03/12 : + ranchero, aventurière   // 27/11 : modèles du héros et de l'héroïne (planches hero_<h|f><modèle>_n)

// 25/11 (demande de l'utilisateur) : Cloud Jimny pour l'homme, Cloudy Jimny pour la femme.
export const DEFAULT_NAMES = ['Cloud Jimny', 'Cloudy Jimny'];
export function createCustomizer({ getLook, getName, onStart, onContinue, onBack }) {
  const pctx = $('#preview').getContext('2d');
  let dir = 0, inGame = false, tab = 'corps';

  function buildOpts() {
    const L = getLook();
    // labels === 1 : nuancier de couleurs ; sinon tableau/objet de libellés pour des boutons.
    const sec = (title, k, vals, labels) => `<div style="margin-top:8px"><b>${title}</b><div class="row">` + vals.map((v, i) => labels === 1
      ? `<div class="chip ${L[k] === v ? 'sel' : ''}" style="background:${v}" data-k="${k}" data-v="${v}"></div>`
      : `<button class="${String(L[k] ?? '') === String(v) ? 'on' : ''}" data-k="${k}" data-v="${v}">${labels[v] ?? labels[i]}</button>`).join('') + '</div></div>';
    // 18/11 (soir) : héros en « pixel moderne » — sexe et plus de choix (src/render/folk.js, HERO_OPTS)
    // 19/11 : personnalisation simplifiée (planches fournies) : homme ou femme, sac à dos, couleur des cheveux
    const O = HERO_OPTS, bt = (title, k) => sec(title, k, Object.keys(O[k]), O[k]);
    const mode = `<div class="row modePerso"><button class="${L.avance || L.calques ? '' : 'on'}" data-mode="0">${PT.modeSimple}</button><button class="${L.avance ? 'on' : ''}" data-mode="1">${PT.modeAvance}</button><button class="${L.calques ? 'on' : ''}" data-mode="2">${PT.modeCalques}</button></div>`;
    if (L.calques) {   // 05/12 : essai « calques v3 » (pièces Gemini, src/render/calques.js)
      const C = { ...CALQ_DEFAUT, ...(L.calq || {}) }, O = HERO_OPTS;
      const cc = (title, k, vals) => `<div style="margin-top:8px"><b>${title}</b><div class="row">` + vals.map(v => `<div class="chip ${C[k] === v ? 'sel' : ''}" style="background:${v}" data-cq="${k}" data-v="${v}"></div>`).join('') + '</div></div>';
      const bb = (title, k, opts) => `<div style="margin-top:8px"><b>${title}</b><div class="row">` + Object.entries(opts).map(([v, n]) => `<button class="${String(C[k] || '') === v ? 'on' : ''}" data-cq="${k}" data-v="${v}">${n}</button>`).join('') + '</div></div>';
      $('#lookOpts').innerHTML = mode + `<p class="info">${PT.calquesInfo}</p><div class="row"><button data-cqrand="1">${PT.hasardCalques}</button></div>` + bb(PT.coiffure, 'coiffure', PT.coiffures) + (C.coiffure ? cc(PT.couleurCheveux, 'cheveux', O.hairC2) : '')
        + cc(PT.chemise, 'chemise', O.cloth) + cc(PT.manches, 'manches', O.cloth) + cc(PT.couleurBas, 'pantalon', O.cloth) + cc(PT.chaussures, 'bottes', O.shoes.concat(['#4a3020', '#7a2a2a'])) + cc(PT.ceinture, 'ceinture', ['#8a5a32', '#3a2a20', '#c8a040', '#2a2a2a'])
        + bb(PT.gilet, 'gilet', { '': PT.aucun, oui: '✔' }) + (C.gilet ? cc(PT.couleurDessus, 'giletC', O.cloth) : '');
      return;
    }
    if (L.avance) {   // 05/12 (inspiré de SAMS) : le héros dessiné pièce par pièce (folk.js), en onglets, avec « au hasard »
      const col = (title, k, vals) => sec(title, k, vals, 1), opt0 = (title, k, vals) => `<div style="margin-top:8px"><b>${title}</b><div class="row"><button class="${L[k] ? '' : 'on'}" data-k="${k}" data-v="">${PT.aucun}</button>` + vals.map(v => `<div class="chip ${L[k] === v ? 'sel' : ''}" style="background:${v}" data-k="${k}" data-v="${v}"></div>`).join('') + '</div></div>';
      const T = { corps: bt(PT.sexe, 'body') + bt(PT.carrure, 'build') + col(PT.peau, 'skin', O.skin2) + col(PT.yeux, 'eye', O.eye2),
        cheveux: bt(PT.coiffure, 'hair') + col(PT.couleurCheveux, 'hairC', O.hairC2) + (L.body === 'f' ? '' : bt(PT.barbe, 'beard')),
        habits: bt(PT.haut, 'top') + col(PT.couleurHaut, 'shirt', O.cloth) + bt(PT.dessus, 'extra') + (L.extra ? col(PT.couleurDessus, 'extraC', O.cloth) : '') + bt(PT.bas, 'bottom') + col(PT.couleurBas, 'pants', O.cloth) + col(PT.chaussures, 'shoes', O.shoes.concat(['#4a3020', '#7a2a2a'])),
        access: bt(PT.chapeau, 'hat') + (L.hat && L.hat !== 'paille' ? col(PT.couleurChapeau, 'hatC', O.hatC.concat(['#5a3a22', '#c8a070'])) : '') + opt0(PT.foulard, 'scarf', O.scarf.filter(Boolean).concat(['#4a8a3a', '#f4f1de'])) };
      $('#lookOpts').innerHTML = mode + `<p class="info">${PT.avanceInfo}</p><div class="row ongletsPerso">` + Object.entries(PT.onglets).map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('') + `<button data-rand="1">${PT.hasard}</button></div>` + T[tab];
      return;
    }
    const MD = HERO_MODELS[L.body === 'f' ? 'f' : 'h'];   // 27/11 (demande de l'utilisateur) : le héros 2 (le vagabond) et l'héroïne 2 (la mécano) se choisissent ici
    $('#lookOpts').innerHTML = mode + bt('Sexe', 'body')
      + sec('Personnage', 'model', Object.keys(MD), MD)
      + `<div style="margin-top:8px"><b>Couleur des cheveux</b><div class="row">` + HERO_HAIR.map(v => v ? `<div class="chip ${L.hairC === v ? 'sel' : ''}" style="background:${v}" data-k="hairC" data-v="${v}"></div>` : `<button class="${!HERO_HAIR.includes(L.hairC) || !L.hairC ? 'on' : ''}" data-k="hairC" data-v="">Naturelle</button>`).join('') + '</div></div>'
      + sec('Couleur de peau', 'skin', HERO_SKIN, 1)
      + (L.model ? '' : sec('Chemise', 'shirt', HERO_SHIRT, 1))
      + (L.model === 'm' ? '' : sec(L.model === 'v' ? 'Poncho' : 'Salopette', 'extraC', HERO_OVERALLS, 1))
      + `<div style="margin-top:8px"><b>Couleur des yeux</b><div class="row"><button class="${L.eye ? '' : 'on'}" data-k="eye" data-v="">Naturels</button>` + HERO_EYE.map(v => `<div class="chip ${L.eye === v ? 'sel' : ''}" style="background:${v}" data-k="eye" data-v="${v}"></div>`).join('') + '</div></div>';   // 27/11 (lot 6) : yeux de la planche par défaut
  }
  // couleur facultative : « Aucun » puis le nuancier
  function opt(title, k, vals = WEST_OPTS[k]) {
    const L = getLook(), cur = L[k] || '';
    return `<div style="margin-top:8px"><b>${title}</b><div class="row"><button class="${cur ? '' : 'on'}" data-k="${k}" data-v="">Aucun</button>`
      + vals.filter(Boolean).map(v => `<div class="chip ${cur === v ? 'sel' : ''}" style="background:${v}" data-k="${k}" data-v="${v}"></div>`).join('') + '</div></div>';
  }
  function yn(title, k) {
    const L = getLook();
    return `<div style="margin-top:8px"><b>${title}</b><div class="row">` + YESNO[k].map((t, i) => `<button class="${!!L[k] === !!i ? 'on' : ''}" data-k="${k}" data-b="${i}">${t}</button>`).join('') + '</div></div>';
  }
  const pick = a => a[(Math.random() * a.length) | 0], keys = o => Object.keys(o);
  $('#lookOpts').onclick = e => {
    const D = e.target.dataset;
    if (D.mode != null) { const L = getLook(); delete L.sheet; L.doll = true; delete L.avance; delete L.calques; if (D.mode === '1') { L.avance = true; delete L.model; } if (D.mode === '2') { L.calques = true; delete L.model; } buildOpts(); return; }   // 05/12
    if (D.cqrand) { const L = getLook(), O = HERO_OPTS; L.calq = { coiffure: pick(['', 'bataille', 'longs', 'bataille', 'longs']), cheveux: pick(O.hairC2), chemise: pick(O.cloth), manches: pick(O.cloth), pantalon: pick(O.cloth), bottes: pick(O.shoes), ceinture: pick(['#8a5a32', '#3a2a20', '#c8a040', '#2a2a2a']), gilet: pick(['', 'oui']), giletC: pick(O.cloth) }; buildOpts(); return; }   // 05/12
    if (D.cq) { const L = getLook(); L.calq = { ...(L.calq || {}), [D.cq]: D.v }; buildOpts(); return; }   // 05/12 : calques v3
    if (D.tab) { tab = D.tab; buildOpts(); return; }
    if (D.rand) { const L = getLook(), O = HERO_OPTS; Object.assign(L, { build: pick(keys(O.build)), skin: pick(O.skin2), eye: pick(O.eye2), hair: pick(keys(O.hair)), hairC: pick(O.hairC2), beard: L.body === 'f' ? '' : pick(keys(O.beard)),
      top: pick(keys(O.top)), shirt: pick(O.cloth), extra: pick(keys(O.extra)), extraC: pick(O.cloth), bottom: L.body === 'f' ? pick(keys(O.bottom)) : 'pant', pants: pick(O.cloth), shoes: pick(O.shoes), hat: pick(keys(O.hat)), hatC: pick(O.hatC), scarf: pick(O.scarf) }); buildOpts(); return; }
    const { k, v, b } = e.target.dataset; if (!k) return;
    const L = getLook(); delete L.sheet; L.doll = true;
    L[k] = b != null ? b === '1' : k === 'backpack' ? +v : v; if (k === 'body') delete L.model; if (k === 'model' && !v) delete L.model; if (k === 'body' && DEFAULT_NAMES.includes($('#iName').value.trim())) $('#iName').value = ''; buildOpts();   // 25/11 : nom par défaut selon le sexe
  };
  $('#rotL').onclick = () => { dir = ROT_L[dir]; };
  $('#rotR').onclick = () => { dir = ROT_R[dir]; };
  // 24/11 (demande de l'utilisateur) : sur téléphone, le clavier restait affiché après le nom et cachait le jeu.
  // On le ferme dès qu'on valide, qu'on touche ailleurs ou qu'on lance la partie, et on remet la page en place.
  const iName = $('#iName'), hideKb = () => { if (document.activeElement === iName) iName.blur(); setTimeout(() => window.scrollTo(0, 0), 50); };
  iName.addEventListener('change', hideKb);
  document.addEventListener('pointerdown', e => { if (e.target !== iName && document.activeElement === iName) hideKb(); }, true);
  $('#bStart').onclick = () => { const nm = $('#iName').value.trim(); if (!nm) { iName.classList.add('manque'); iName.focus(); return; } hideKb(); onStart(nm.slice(0, 14), inGame); };   // 03/12 (l'utilisateur) : plus de nom proposé, il faut en écrire un
  $('#bContinue').onclick = () => onContinue();
  $('#bBack').onclick = () => onBack && onBack();

  return {
    open(game, hasSave) {
      inGame = game;
      $('#ovLook').classList.add('on'); { const nm = getName(); $('#iName').value = DEFAULT_NAMES.includes(nm) ? '' : nm; iName.classList.remove('manque'); } buildOpts();
      $('#bStart').textContent = game ? 'Valider ✔' : (hasSave ? 'Nouvelle partie ▶' : 'Commencer ▶');
      $('#bContinue').style.display = 'none';
      $('#bBack').style.display = game ? 'none' : '';
    },
    close() { $('#ovLook').classList.remove('on'); },
    isOpen: () => $('#ovLook').classList.contains('on'),
    status(t) { $('#netState').textContent = t; },
    draw(t) {
      pctx.setTransform(4, 0, 0, 4, 0, 0); pctx.imageSmoothingEnabled = false;   // aperçu 36 × 50, dessiné ×4 (1 pixel du dessin = 3 pixels) (poupée haute définition)
      pctx.fillStyle = GRASS[0]; pctx.fillRect(0, 0, 36, 50);
      pctx.fillStyle = '#5a9a3e'; for (const [x, y] of [[4, 8], [27, 6], [6, 36], [29, 33], [17, 4]]) { pctx.fillRect(x, y + 1, 1, 2); pctx.fillRect(x + 2, y + 1, 1, 2); pctx.fillRect(x + 1, y, 1, 3); }
      pctx.fillStyle = '#f07ab0'; pctx.fillRect(30, 40, 2, 2); pctx.fillStyle = '#f5e050'; pctx.fillRect(3, 24, 2, 2);
      drawChar(pctx, 12, 27, getLook(), dir, 1 + ((t / 85 | 0) % 8), t);   // 19/11 : l'aperçu marche dans toutes les directions
    }
  };
}
