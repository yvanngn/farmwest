// Lance seulement les tests des fichiers modifiés (depuis le dernier push), 60 s au plus ; au-delà on abandonne (l'Action tranche).
import { execSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
const sh = c => { try { return execSync(c, { encoding: 'utf8' }); } catch { return ''; } };
const files = [...new Set([...sh('git diff --name-only origin/main').split('\n'), ...sh('git ls-files -o --exclude-standard').split('\n')])].filter(Boolean);
const tests = new Set(files.filter(f => /^tests\/.*\.test\.js$/.test(f) && existsSync(f)));
const noms = files.filter(f => /^src\/.*\.js$/.test(f)).map(f => basename(f, '.js'));
for (const t of readdirSync('tests').filter(f => f.endsWith('.test.js'))) {
  const src = readFileSync('tests/' + t, 'utf8');
  if (noms.some(n => t.includes(n) || new RegExp(`/${n}\\.js['"]`).test(src))) tests.add('tests/' + t);
}
const liste = [...tests].slice(0, 25);
if (!liste.length) { console.log('Aucun test concerné.'); process.exit(0); }
console.log('Tests lancés :', liste.join(' '));
const r = spawnSync('node', ['--test', ...liste], { stdio: 'inherit', timeout: 60000 });
if (r.error && r.error.code === 'ETIMEDOUT') { console.log('⏱️ Plus de 60 s : abandon, on pousse et l\'Action tranche.'); process.exit(0); }
process.exit(r.status || 0);
