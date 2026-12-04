// 04/12 (chantier 4, lot U5) : remet à jour la partie automatique de docs/COMPLETION.md (voir tools/lib/completion-core.mjs).
// Usage : node tools/completion.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { remplacerAuto } from './lib/completion-core.mjs';
import { ROOT } from './lib/chrome.mjs';
const f = join(ROOT, 'docs/COMPLETION.md');
writeFileSync(f, remplacerAuto(readFileSync(f, 'utf8')));
console.log('écrit docs/COMPLETION.md');
