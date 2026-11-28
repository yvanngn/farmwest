// 28/11 : application installée = déjà en plein écran : pas de requestFullscreen (message « pour quitter le plein écran »), orientation verrouillée seulement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goFullscreen, isInstalled } from '../src/ui/screen.js';

function monde(installed) {
  const calls = { fs: 0, lock: [] };
  globalThis.matchMedia = q => ({ matches: installed && q === '(display-mode: fullscreen)' });
  globalThis.document = { documentElement: { requestFullscreen: async () => { calls.fs++; } }, fullscreenElement: null };
  Object.defineProperty(globalThis, 'screen', { configurable: true, value: { orientation: { lock: async o => { calls.lock.push(o); }, unlock() {}, type: 'landscape-primary' } } });
  return calls;
}
test('application installée : orientation verrouillée sans demander le plein écran', async () => {
  const c = monde(true); assert.equal(isInstalled(), true);
  await goFullscreen('landscape'); assert.equal(c.fs, 0); assert.deepEqual(c.lock, ['landscape']);
});
test('page dans le navigateur : plein écran demandé comme avant', async () => {
  const c = monde(false); assert.equal(isInstalled(), false);
  await goFullscreen('landscape'); assert.equal(c.fs, 1); assert.deepEqual(c.lock, ['landscape']);
});
