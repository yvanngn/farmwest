// 25/11 (demande de l'utilisateur) : en partie à plusieurs, quand un autre joueur est tout près, un bouton 😊 apparaît
// près du bouton d'action. Il ouvre une roue d'émojis classiques ; le dernier, 💬, ouvre le chat pour écrire un message.
// L'émoji ou le message s'affiche quelques secondes dans une bulle au-dessus de la tête (chez tout le monde).
export const EMOTES = ['👋', '😂', '😮', '😢', '❤️', '👍', '🐰', 'catG', 'catW'];   // 27/11 (soir) : moins d'émojis ; le lapin revient, et un chat gris et un chat blanc (dessinés)
export const BUBBLE_MS = 5000, CHAT_MAX = 80, NEAR = 8;
export const cleanChat = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX);
export const nearNpc = g => Object.values(g.npcs || {}).some(n => n.scene === (g.S.scene || 'farm') && Math.hypot(n.x - g.S.x, n.y - g.S.y) < 2.5);
export const nearPlayer = g => g.S.game && g.S.game.mode === 'multi' && Object.values(g.others || {}).some(o => (o.scene || 'farm') === (g.S.scene || 'farm') && Math.hypot(o.x - g.S.x, o.y - g.S.y) < NEAR);
export const setBubble = (o, t, now = Date.now()) => { o.bubble = { t, until: now + BUBBLE_MS }; };

import { askDuel, nearestPlayer } from '../systems/duel.js';
import { askTrade } from '../systems/trade.js';
import { EMO_CATS, emoCatUrl } from '../render/emocats.js';
export function createEmotes({ g, send }) {
  if (typeof document === 'undefined') return { update() {} };
  const host = document.getElementById('droite'), btn = document.createElement('button');
  btn.id = 'bEmote'; btn.className = 'rond'; btn.textContent = '😊'; btn.setAttribute('aria-label', 'Émojis et chat'); btn.hidden = true;
  host.appendChild(btn);
  const ov = document.createElement('div'); ov.id = 'ovEmote'; ov.className = 'overlay';
  ov.innerHTML = `<div class="emo-roue">${[...EMOTES, '⚔️', '🕹️', '🤝', '💬'].map((e, i, a) => `<button data-e="${e}" style="--a:${(i / a.length) * 360}deg">${EMO_CATS[e] ? `<img src="${emoCatUrl(e)}" alt="chat" width="34" height="34" style="image-rendering:pixelated;pointer-events:none">` : e}</button>`).join('')}</div>
    <form class="emo-chat" hidden><input maxlength="${CHAT_MAX}" placeholder="Ton message…" enterkeyhint="send" autocomplete="off"><button>Envoyer</button></form>`;
  document.body.appendChild(ov);
  const form = ov.querySelector('form'), input = form.querySelector('input');
  const close = () => { ov.classList.remove('on'); form.hidden = true; input.blur(); };
  const post = (kind, t) => { setBubble(g.selfBubbleHolder ||= {}, t); g.selfBubble = g.selfBubbleHolder.bubble; send(kind, { id: g.uid, [kind === 'chat' ? 't' : 'e']: t }); };
  /* 24/12 (l'utilisateur) : en solo, pas de défis (⚔️ duel, 🕹️ Farm Ball) : on les retire de la roue et on répartit les autres */
  const roue = () => { const solo = !(g.S.game && g.S.game.mode === 'multi'), L = [...ov.querySelectorAll('.emo-roue > [data-e]')];
    for (const b of L) b.hidden = solo && (b.dataset.e === '⚔️' || b.dataset.e === '🕹️');
    const vis = L.filter(b => !b.hidden); vis.forEach((b, i) => b.style.setProperty('--a', (i / vis.length) * 360 + 'deg')); };
  btn.addEventListener('pointerup', e => { e.stopPropagation(); roue(); ov.classList.add('on'); });
  ov.addEventListener('pointerup', e => {
    const b = e.target.closest('[data-e]');
    if (b) { if (b.dataset.e === '⚔️') { askDuel(g); close(); } else if (b.dataset.e === '🤝') { askTrade(g); close(); } else if (b.dataset.e === '🕹️') { const p = nearestPlayer(g); if (p) g.bus.emit('ballDuel', p); close(); } else if (b.dataset.e === '💬') { form.hidden = false; setTimeout(() => input.focus(), 30); } else { post('emote', b.dataset.e); close(); } e.stopPropagation(); return; }
    if (e.target === ov) close();
  });
  form.addEventListener('submit', e => { e.preventDefault(); const t = cleanChat(input.value); input.value = ''; if (t) post('chat', t); close(); });
  return { update() { const show = !!nearPlayer(g) || nearNpc(g);   // 03/12 (l'utilisateur) : près d'un autre joueur ou d'un habitant
    if (btn.hidden === show) btn.hidden = !show; if (!show && ov.classList.contains('on') && form.hidden) close(); } };
}
