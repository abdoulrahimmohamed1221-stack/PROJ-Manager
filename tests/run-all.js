// Lance toutes les séries de tests et affiche le bilan.
// Prérequis : npm install, puis npx playwright install chromium
const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const files = [...fs.readdirSync(__dirname).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => path.join(__dirname, f)),
  ...fs.readdirSync(path.join(__dirname, 'sync')).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => path.join(__dirname, 'sync', f))];
let ok = 0, ko = 0;
for (const f of files) {
  let out = ''; try { out = execFileSync('node', [f], { encoding: 'utf8', timeout: 900000 }); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
  const pass = (out.match(/^(PASS|OK) /gm) || []).length, fail = (out.match(/^FAIL/gm) || []).length;
  const auto = out.match(/"n":(\d+),"ok":(\d+)/g);
  const tot = [...out.matchAll(/== (\d+)\/(\d+)/g)];
  let p = pass, k = fail; if (tot.length) { p = 0; k = 0; tot.forEach(m => { p += +m[1]; k += m[2] - m[1]; }); } if (auto) auto.forEach(a => { const [, n, o] = a.match(/"n":(\d+),"ok":(\d+)/); p += +o; k += n - o; });
  ok += p; ko += k; console.log(`${k ? '✗' : '✓'} ${path.relative(__dirname, f).padEnd(34)} ${p} réussis${k ? `, ${k} en échec` : ''}`);
}
console.log(`\nTotal : ${ok} vérifications réussies, ${ko} en échec`); process.exit(ko ? 1 : 0);
