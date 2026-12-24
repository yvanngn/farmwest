// Lot 32 (21/11) : décors dessinés d'après les planches fournies par l'utilisateur (docs/sprites/decors/*.jpg →
// assets/decors/*.webp, outil tools/decors-from-planches.py puis tools/decors-webp.py). Qualité d'origine : l'image est réduite une seule fois à la
// taille d'affichage réelle (pixels de l'écran), puis gardée en cache. Tant qu'une image n'est pas chargée, l'ancien
// dessin par code sert de secours.
export const DECORS = ['boss_millepattes', 'boss_grizzly', 'jr_transat', 'jr_parasol', 'jr_parasol_ouvert', 'jr_barque', 'mt_sapin', 'mt_sapin2', 'mt_sapin_petit', 'mt_buisson', 'mt_rocher', 'mt_caillou', 'mt_pilier', 'mt_eboulis', 'mt_trou_peche', 'mt_belvedere', 'mt_panneau', 'mt_achillee', 'mt_grotte_eboulis', 'mt_grotte_ouverte', 'mt_grotte_planches', 'mt_grotte_petite', 'mt_lac_bord', 'mt_lac_coin', 'mt_corniche', 'mt_corniche_coin', 'cim_caveau', 'cim_caveau_ouvert', 'cim_tombe', 'cim_croix', 'cim_butte', 'cim_ange', 'cim_grille', 'cim_arbre_mort', ...['citrouille', 'citrouille2', 'citrouilles', 'foin', 'bougies', 'lanterne', 'toile', 'chauve_souris', 'fantome', 'epouvantail', 'fausse_tombe', 'chaudron'].map(n => 'hw_' + n), 'cos_loupgarou', 'cos_vampire', 'cos_momie', 'cos_meduse', 'cos_kraken', 'cos_zombie', 'cos_mortvivant', 'cos_squelette', ...['sapin', 'sapin_petit', 'cadeau', 'cadeaux', 'bonhomme', 'bougies', 'ruban', 'luge', 'couronne', 'lanterne', 'sucre_orge', 'chocolat'].map(n => 'nl_' + n), ...['palmier', 'parasol', 'transat', 'feu', 'lanternes', 'ballons', 'guitare', 'scene', 'seau', 'chateau', 'ballon', 'torche'].map(n => 'pl_' + n), ...['charrette', 'tonneau', 'tulipes', 'marguerites', 'arche', 'fanions', 'arrosoir', 'semis', 'bouquet', 'couronne', 'banc', 'panneau'].map(n => 'fl_' + n), 'cos_diable', 'cos_extraterrestre', 'cos_insecte', 'cos_gorille', ...['radis', 'haricot', 'pomme_de_terre', 'oignon', 'carrot', 'courgette', 'betterave', 'ail', 'laitue', 'concombre', 'poireau', 'navet', 'petits_pois', 'epinard', 'tomate', 'poivron', 'citrouille', 'chou', 'panais', 'chou_frise', 'pommier_jeune', 'pommier', 'pommier_fruits'].map(n => 'lg_' + n), ...['airelle', 'genevrier', 'eglantier', 'sureau'].flatMap(n => ['mt_' + n, 'mt_' + n + '_vide']),   // 19/12 : la montagne (Gemini)
  'haie_baies', 'haie_mures', 'coffre', 'chaudron', 'feu_camp', 'tente', 'boite_lettres', 'etal_stand', 'calendrier', 'tas_terre', 'trou', 'souche',   // 04/12 : objets de la ferme et de la place (Gemini)
  'cactus_grand', 'cactus_petit', 'broussaille', 'sapin', 'cypres', 'arbre_fleurs', 'rocher_grand', 'rocher_bas', 'cailloux', 'caillou', 'roche_plate', 'roche_pilier',
  'filon_cuivre', 'filon_etain', 'filon_argent', 'filon_fer', 'filon_or', 'filon_or2', 'filon_cobalt', 'filon_zinc', 'filon_nickel', 'saloon', 'fontaine',
  'diligence_gauche', 'diligence_face', 'diligence_dos', 'roue', 'diligence_caisse', 'diligence_trot',
  'train_sud', 'train_nord', 'train_est', 'train_ouest',
  'bat_mairie', 'bat_sherif', 'bat_magasin', 'bat_boutique', 'bat_banque', 'bat_poste', 'bat_gare', 'bat_grange', 'bat_forge', 'bat_boulangerie', 'bat_boucherie', 'bat_bibliotheque', 'bat_restaurant', 'bat_ecole', 'maison_lony', 'buisson_lony', 'meuble_lit', 'meuble_petit_lit', 'meuble_table', 'meuble_cuisine', 'meuble_tapis', 'meuble_plante', 'meuble_banc', 'meuble_salle_eau', 'meuble_tableau', 'meuble_pupitre', 'meuble_bureau', 'meuble_escalier', 'meuble_etabli', 'meuble_four', 'meuble_tonneaux', 'meuble_rayonnages', 'meuble_vitrine', 'meuble_chaises', 'meuble_table_examen', 'meuble_banc_prison', 'meuble_paille', 'meuble_mangeoire', 'meuble_nid', 'meuble_auge', 'meuble_canape', 'meuble_cartons', 'meuble_bauge', 'meuble_etabli_casse', 'meuble_four_casse', 'meuble_banc_dossier', 'bat_bar', 'bat_fontaine', 'pigeonnier', 'pigeon_vol', 'fanions', 'maison_luna', 'maison_hailey', 'maison_remy', 'maison_myst', 'maison_ed', 'maison_franck', 'maison_franck_ouvert', 'maison_clinique', 'mob_pig', 'mob_sanglier', 'mob_marmotte', 'mob_slime_v', 'mob_slime_b', 'mob_roi_slime', 'mob_troll', 'chene_0', 'chene_1', 'chene_2', 'chene_3', 'cactus_0', 'cactus_1', 'cactus_2', 'cactus_3', 'cactus_4', 'cactus_5', 'cactus_6', 'cactus_7', 'cheval', 'cheval_noir', 'cheval_clair', 'ani_cat_sit_f', 'ani_cat_sit_b', 'ani_cat_sit_s', 'ani_dog_sit_f', 'ani_dog_sit_b', 'ani_dog_sit_s', 'bat_ecurie', 'bat_atelier', 'bat_maison', 'bat_cabane', 'bat_bureau', 'bat_mine', 'bat_prison', 'bat_animalerie', 'bat_poissonnerie', 'bat_halle', 'bat_veto', 'bat_ferme_maison', 'bat_ferme_grange', 'bat_poulailler', 'bat_porcherie', 'bat_bergerie', 'etal_panneau', 'bat_chenil'];   // 30/11 : 16 bâtiments de la planche (assets/decors/bat_*.png)
// 30/11 : bâtiments de la planche posés sur les emplacements de la ville (slot du plan, nom affiché sur la façade, sprite)
export const TOWN_BAT = {
  E: { sign: null, sprite: 'bat_sherif', px: 4 }, J: { sign: null, sprite: 'bat_atelier', px: 4 }, G: { sign: null, sprite: 'bat_forge', px: 4 }   /* 01/12 : nouveaux dessins de face avec le nom déjà dans l'image : pas de plaque */,
  A: { sign: 'ANIMALERIE', sy: .40, sprite: 'bat_animalerie', px: 4 }, I: { sign: null, sprite: 'bat_bibliotheque', px: 4 }, O: { sign: null, sprite: 'bat_boulangerie', px: 4 },
  V: { sign: null, sprite: 'bat_boucherie', px: 4 }, Y: { sign: null, sprite: 'bat_restaurant', px: 4 }, Q: { sign: null, sprite: 'bat_ecole', px: 4, k: .72 } /* 06/12 : l'école (niveau 9) */, R: { sign: null, sprite: 'bat_bar', px: 4 }, W: { sign: null, sprite: 'bat_mairie', px: 4 }, F: { sign: null, sprite: 'bat_fontaine', px: 4 },   // 02/12 : bar d'Ed, fontaine du rond-point
  U: { sign: null, sprite: 'bat_magasin', px: 4 }, Z: { sign: 'POISSONNERIE', sy: .58, sprite: 'bat_poissonnerie', px: 4 }, P: { sign: 'VÉTÉRINAIRE', sy: .56, sprite: 'bat_veto', px: 4, when: S => !!(S.veto && S.veto.built) }, K: { sign: 'PRISON', sy: .50, sprite: 'bat_prison', px: 4 }, B: { sign: 'BANQUE', sy: .60, sprite: 'bat_banque', px: 4 }, N: { sign: 'POSTE', sy: .45, sprite: 'bat_poste', px: 4 }, M: { sign: 'MARCHÉ', sy: .52, sprite: 'bat_halle', px: 4 }
};
export const BAT_W = 35;   // 30/11 (soir) : largeur affichée d'un bâtiment = BAT_W px par tuile de largeur du plan (était 28 : trop petits)
// 01/12 : largeur affichée d'un bâtiment (px du jeu) : les dessins de face (px: 4) gardent tous la même échelle (1 px du jeu = 4 px de l'image) ; les autres tiennent dans BAT_W par tuile
export const batWidth = (slot, b) => { const t = TOWN_BAT[slot], im = t && t.px && decor(t.sprite); return im ? Math.round((b.w + .6) * 16 * (t.k || 1)) : b.w * BAT_W; };   // 08/12 : k = dessin plus étroit (l'école, haute avec son clocher, était disproportionnée)   // 02/12 (soir) : largeur selon l'emprise (tailles homogènes), plus selon la taille de l'image
export const batSprite = slot => { const b = TOWN_BAT[slot]; return b && decor(b.sprite) ? b.sprite : null; };
// (fin 30/11)   // 21/11 : train (vues nord, est, ouest gardées pour plus tard)
export const TRAIN_CHIMNEY = 0.825;   // hauteur de la cheminée dans train_sud (fraction depuis le haut)
export const VEIN_DECOR = { copper: 'filon_cuivre', tin: 'filon_etain', silver: 'filon_argent', iron: 'filon_fer', gold: 'filon_or', cobalt: 'filon_cobalt', zinc: 'filon_zinc', nickel: 'filon_nickel' };
const IM = {}, CACHE = new Map();
let ready = 0;
const DECOR_REV = 26;   // 04/12 : passage en WebP sans perte   // 01/12 (étal du panneau, rev 11) : à augmenter quand un décor est redessiné sous le même nom (Nginx garde les png 30 jours)
// 04/12 (règle de l'utilisateur) : décors en WebP sans perte (tools/decors-webp.py)
const loadDecor = (n, base) => new Promise(res => { const i = new Image(); i.onload = () => { ready++; IM[n] = i; res(true); }; i.onerror = () => res(false); i.src = base + n + '.webp?r=' + DECOR_REV; if (!IM[n]) IM[n] = i; });
export function preloadDecors(base = 'assets/decors/') {
  return Promise.all(DECORS.map(n => loadDecor(n, base)));
}
// 07/12 (soir, l'utilisateur : décor disparu avec un réseau instable) : les décors qui n'ont pas pu se charger sont redemandés ;
// renvoie le nombre de décors arrivés (0 : rien de nouveau).
export const missingDecors = () => DECORS.filter(n => !decor(n));
export function retryDecors(base = 'assets/decors/') {
  return Promise.all(missingDecors().map(n => loadDecor(n, base))).then(r => r.filter(Boolean).length);
}
export const decor = n => { const i = IM[n]; return i && i.complete && i.naturalWidth ? i : null; };
// Image réduite à w × h pixels d'écran (réduction en plusieurs passes, nette).
let SCALES = 0; export const newDecorFrame = () => { SCALES = 0; };
// 25/12 : outil tools/decors-taille.mjs : largeur dans le monde la plus grande de chaque décor
const mesure = (n, w) => { if (typeof window !== 'undefined' && window.__mesureDecors) window.__mesureDecors[n] = Math.max(window.__mesureDecors[n] || 0, w); };
function scaled(n, w, h) {
  const k = n + ':' + w + 'x' + h; let c = CACHE.get(k); if (c) return c;
  if (++SCALES > 60) return null;   // 20/12 (perfs) : au plus 60 réductions par image ; le reste à l'image suivante
  const src = decor(n); if (!src) return null;
  let cur = src, cw = src.naturalWidth, ch = src.naturalHeight;
  while (cw / 2 > w) { const t = document.createElement('canvas'); t.width = Math.max(w, cw >> 1); t.height = Math.max(h, ch >> 1); const tg = t.getContext('2d'); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high'; tg.drawImage(cur, 0, 0, t.width, t.height); cur = t; cw = t.width; ch = t.height; }
  c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, w, h);
  if (CACHE.size > 1500) CACHE.delete(CACHE.keys().next().value);   // 20/12 (perfs) : on oublie le plus ancien, plus de tout vider (sinon tout est réduit de nouveau à chaque image)
  CACHE.set(k, c); return c;
}
// 20/12 (perfs) : un arbre et son ombre dans une seule petite toile (une copie par image au lieu de deux), refaite quand l'ombre tourne
const ARBRES = new Map();
export function drawDecorOmbre(c, n, cx, by, w, sx, sy, rx, ry, a, dx) { mesure(n, w);
  const src = decor(n); if (!src) return false;
  const s = Math.abs(c.getTransform().a) || 1, h = w * src.naturalHeight / src.naturalWidth, k = n + ':' + s + ':' + w + ':' + rx + ':' + ry + ':' + a + ':' + Math.round(dx);
  let o = ARBRES.get(k);
  if (!o) { const im = scaled(n, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); if (!im) return false;
    const L = Math.min(cx - w / 2, sx + dx - rx) - 1, R = Math.max(cx + w / 2, sx + dx + rx) + 1, Tp = by - h, B = Math.max(by, sy + ry + 1);
    o = document.createElement('canvas'); o.width = Math.ceil((R - L) * s); o.height = Math.ceil((B - Tp) * s); const g = o.getContext('2d'); g.scale(s, s);
    g.fillStyle = 'rgba(20,12,8,' + a + ')'; for (let d = -ry; d <= ry; d++) { const ww = Math.round(rx * Math.sqrt(1 - (d * d) / (ry * ry))); g.fillRect(Math.round(sx + dx) - ww - L, sy + d - Tp, ww * 2, 1); }
    g.drawImage(im, cx - w / 2 - L, 0, w, h); o.L = L - cx; o.T = Tp - by; o.W = R - L; o.H = B - Tp;
    if (ARBRES.size > 600) ARBRES.delete(ARBRES.keys().next().value); ARBRES.set(k, o); }
  c.drawImage(o, cx + o.L, by + o.T, o.W, o.H); return true;
}
// Dessine le décor n, centré en cx, posé sur by (bas de l'image), large de w pixels du monde. Renvoie false si pas chargé.
export function drawDecor(c, n, cx, by, w, flip = false) { mesure(n, w);
  const src = decor(n); if (!src) return false;
  const s = Math.abs(c.getTransform().a) || 1, h = w * src.naturalHeight / src.naturalWidth;
  const im = scaled(n, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); if (!im) return false;
  if (flip) { c.save(); c.translate(cx, 0); c.scale(-1, 1); c.drawImage(im, -w / 2, by - h, w, h); c.restore(); }
  else c.drawImage(im, cx - w / 2, by - h, w, h);
  return true;
}
export const decorH = (n, w) => { const i = decor(n); return i ? w * i.naturalHeight / i.naturalWidth : 0; };

// Décor tourné d'un angle (radians) autour de son centre (cx, cy), large de w pixels du monde.
// 28/11 : une tranche [f0, f1] (fractions de la longueur) du décor n, centrée en (cx, cy) et tournée de ang ; w = longueur du décor entier.
// o.vert : décor dessiné de haut en bas (le train vu du dessus), tranche prise en hauteur ; o.dlen : longueur de la tranche à l'écran.
export function drawDecorPart(c, n, f0, f1, cx, cy, w, ang, o = {}) { mesure(n, w);
  const src = decor(n); if (!src) return false;
  const s = Math.abs(c.getTransform().a) || 1, vert = !!o.vert;
  const th = vert ? w * src.naturalWidth / src.naturalHeight : w * src.naturalHeight / src.naturalWidth, dl = o.dlen != null ? o.dlen : (f1 - f0) * w;
  const im = vert ? scaled(n, Math.max(1, Math.round(th * s)), Math.max(1, Math.round(w * s))) : scaled(n, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(th * s))); if (!im) return false;
  c.save(); c.translate(cx, cy); c.rotate(ang);
  if (vert) { const sy = Math.round(f0 * im.height), sh = Math.max(1, Math.round(f1 * im.height) - sy); c.drawImage(im, 0, sy, im.width, sh, -th / 2, -dl / 2, th, dl); }
  else { const sx = Math.round(f0 * im.width), sw = Math.max(1, Math.round(f1 * im.width) - sx); c.drawImage(im, sx, 0, sw, im.height, -dl / 2, -th / 2, dl, th); }
  c.restore(); return true;
}
export function drawDecorRot(c, n, cx, cy, w, ang) { mesure(n, w);
  const src = decor(n); if (!src) return false;
  const s = Math.abs(c.getTransform().a) || 1, im = scaled(n, Math.max(1, Math.round(w * s)), Math.max(1, Math.round(w * s))); if (!im) return false;
  c.save(); c.translate(cx, cy); c.rotate(ang); c.drawImage(im, -w / 2, -w / 2, w, w); c.restore(); return true;
}
// 21/11 : diligence d'après les 3 bandes Gemini (tools/diligence-v2.py) : 4 images de trot par vue (profil gauche, face, dos),
// profil droit = miroir ; de profil, les roues tournent à part (retirées des images, dessinées par-dessus).
export const COACH_CELL = 432;                                  // largeur d'une case du profil dans l'image d'origine
export const COACH_WHEELS = [[222, 211, 40], [370, 201, 50]];   // profil gauche : centre x, centre y, rayon (dans une case)
// 27/11 : de profil, le cheval trotte en 8 images calculées par squelette (outil Trotteur, `python3 -I tools/diligence-trot.py`) :
// diligence_caisse = case 1 sans le cheval ; diligence_trot = 8 images du cheval, posées en COACH_HORSE (marge COACH_HPAD).
export const COACH_HORSE = [1, 107], COACH_HPAD = 12, COACH_HFRAMES = 8;
export const COACH_VIEW = { droite: 'diligence_gauche', gauche: 'diligence_gauche', face: 'diligence_face', dos: 'diligence_dos' };
export const COACH_W = { droite: 126, gauche: 126, face: 60, dos: 60 };
export const COACH_TROT = 380, COACH_SPLIT = 200, COACH_SEAT = [182, 96];   // 💡 durée d'un pas de trot (ms), séparation chevaux / caisse et siège du cocher (pixels de l'image d'origine)
export function drawCoachDecor(c, dir, cx, by, now, moving = true, rider = null) {
  const n = COACH_VIEW[dir], src = decor(n); if (!src || !decor('roue')) return false;
  const w = COACH_W[dir], cw = src.naturalWidth / 4, h = w * src.naturalHeight / cw, flip = dir === 'droite';
  const s = Math.abs(c.getTransform().a) || 1, im = scaled(n, Math.max(4, Math.round(4 * w * s)), Math.max(1, Math.round(h * s))); if (!im) return false;
  const f = moving ? (now / 120 | 0) % 4 : ((now / 650 | 0) % 7 === 0 ? 1 : (now / 650 | 0) % 11 === 3 ? 2 : 0), fw = im.width / 4;   // 27/11 (lot 12, [30]) : à l'arrêt, les chevaux piaffent de temps en temps
  c.save(); c.translate(cx, by - h); if (flip) c.scale(-1, 1);
  const side = dir === 'droite' || dir === 'gauche';
  const cs = side && decor('diligence_caisse'), ts = side && decor('diligence_trot');
  if (cs && ts) {   // 27/11 : caisse fixe + cheval au trot par squelette (un cycle = 2 pas de trot)
    const k = w / COACH_CELL, n = COACH_HFRAMES, ph = (now % (2 * COACH_TROT)) / (2 * COACH_TROT);
    const f = moving ? Math.floor(ph * n) % n : ((now / 650 | 0) % 7 === 0 ? 1 : 0), cb = moving ? Math.sin(ph * Math.PI * 4) * .5 : 0;
    const ci = scaled('diligence_caisse', Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
    const fw = ts.naturalWidth / n, dw = fw * k, dh = ts.naturalHeight * k;
    const ti = scaled('diligence_trot', Math.max(n, Math.round(dw * n * s)), Math.max(1, Math.round(dh * s)));
    if (ci) c.drawImage(ci, -w / 2, cb, w, h);
    if (ti) { const sw = ti.width / n; c.drawImage(ti, f * sw, 0, sw, ti.height, -w / 2 + (COACH_HORSE[0] - COACH_HPAD) * k, (COACH_HORSE[1] - COACH_HPAD) * k, dw, dh); }
    if (rider) rider(c, -w / 2 + COACH_SEAT[0] * k, COACH_SEAT[1] * k + cb);
  } else if (side && moving) {   // 27/11 (nuit) : l'image n'a que 2 poses de trot ; on les fait battre au rythme du trot et on fait monter / descendre les chevaux et la caisse pour que le mouvement soit souple
    const ph = (now % COACH_TROT) / COACH_TROT, pose = ph < .5 ? 0 : 1, sx = Math.round(fw * COACH_SPLIT / COACH_CELL), dw = w * COACH_SPLIT / COACH_CELL;
    const hb = -Math.abs(Math.sin(ph * Math.PI * 2)) * 1.6, cb = Math.sin(ph * Math.PI * 4) * .5;
    c.drawImage(im, pose * fw + sx, 0, fw - sx, im.height, -w / 2 + dw, cb, w - dw, h);
    c.drawImage(im, pose * fw, 0, sx, im.height, -w / 2, hb, dw, h);
    if (rider) rider(c, -w / 2 + COACH_SEAT[0] * w / COACH_CELL, COACH_SEAT[1] * w / COACH_CELL + cb);
  } else { c.drawImage(im, f * fw, 0, fw, im.height, -w / 2, 0, w, h); if (side && rider) rider(c, -w / 2 + COACH_SEAT[0] * w / COACH_CELL, COACH_SEAT[1] * w / COACH_CELL); }
  if (side) {
    const k = w / COACH_CELL, d = moving ? now / 1000 * 70 : 0;   // les roues roulent sans glisser (70 px du monde par seconde)
    for (const [wx, wy, r] of COACH_WHEELS) drawDecorRot(c, 'roue', -w / 2 + wx * k, wy * k, 2 * r * k, -d / (r * k));
  }
  c.restore(); return true;
}
