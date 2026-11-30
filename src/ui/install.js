// 24/11 (demande de l'utilisateur) : Farmwest s'installe comme une application sur Android (sans store) :
// icône sur l'écran d'accueil, plein écran, paysage. Chrome propose l'installation (événement beforeinstallprompt) ;
// on affiche alors un bouton « 📲 Installer Farmwest » sur l'écran titre.
// Sur téléphone tenu droit (hors application installée, déjà en paysage), un voile invite à toucher l'écran : le premier
// toucher passe en plein écran paysage (screen.js, autoLandscape).
import { isMobile, getOrient } from './screen.js';

// 30/11 : vrai appareil mobile seulement (pas le « mode ordinateur » d'un navigateur de téléphone, ni un ordinateur à écran tactile)
export const realMobile = () => typeof navigator !== 'undefined' && (navigator.userAgentData ? navigator.userAgentData.mobile === true : /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) && isMobile();

export const installed = () => typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches);

export function setupInstall() {
  if (typeof document === 'undefined') return;
  let ev = null;
  const b = document.createElement('button'); b.id = 'bInstall'; b.className = 'install-btn'; b.textContent = '📲 Installer Farmwest'; b.hidden = true;
  (document.getElementById('ovTitle') || document.body).appendChild(b);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = !realMobile(); });   // 30/11 : pas de bouton sur ordinateur (écran sans tactile) : l'installer n'aurait pas de sens
  b.addEventListener('click', async e => { e.stopPropagation(); if (!ev) return; ev.prompt(); try { await ev.userChoice; } catch { /* rien */ } ev = null; b.hidden = true; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  // voile « tourne / touche l'écran » en portrait sur téléphone
  const v = document.createElement('div'); v.id = 'tourne'; v.innerHTML = '<div>📱↻</div><p>Farmwest se joue en paysage.<br>Touche l’écran pour passer en plein écran,<br>ou tourne ton téléphone.</p>';
  document.body.appendChild(v);
  const upd = () => { const portrait = innerHeight > innerWidth; v.classList.toggle('on', isMobile() && portrait && getOrient() === 'landscape'); };
  addEventListener('resize', upd); addEventListener('orientationchange', upd); document.addEventListener('fullscreenchange', () => setTimeout(upd, 300)); upd();
}
