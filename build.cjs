// Node 18+ with no packages or network. Run from the repository root.
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const base = __dirname,
  src = path.join(base, 'src'),
  assets = path.join(base, 'art');
const dist = process.argv.includes('--workspace') ? path.join(base, '../../outputs') : path.join(base, 'dist');
fs.mkdirSync(dist, { recursive: true });
const authors = require('./modules.cjs');
const template = fs.readFileSync(path.join(src, 'page.html'), 'utf8'),
  style = ['ui', 'folio', 'street-cinema'].map(name => fs.readFileSync(path.join(src, name + '.css'), 'utf8')).join('\n');
let program = authors
  .map((f) => '\n// ==== ' + f + '.js ====\n' + fs.readFileSync(path.join(src, f + '.js'), 'utf8'))
  .join('\n');
const reel = JSON.parse(fs.readFileSync(path.join(base, 'data/finale.json'), 'utf8'));
const strips = JSON.parse(fs.readFileSync(path.join(base, 'data/motions.json'), 'utf8'));
program =
  '"use strict";\nconst motionData=' +
  JSON.stringify(strips).replace(/</g, '\\u003c') +
  ';\nconst finale=' +
  JSON.stringify(reel).replace(/</g, '\\u003c') +
  ';\n' +
  program;
try {
  new vm.Script(program, { filename: 'game.js' });
} catch (err) {
  fs.writeFileSync(path.join(base, 'program-error.txt'), program);
  throw err;
}
// A file:// developer page may display PNGs from a folder, but cannot read those pixels back.
// Only the nine print sheets need an inline fallback for saving a player-created magazine.
const inkSheets = new Set(['hero', 'motion', 'tech', 'boxing', 'street', 'wharf', 'qin', 'foodlane', 'wing']);
const paper = {};
const rel = {},
  data = {},
  cache = path.join(base, 'pack');
const onlyIndex = process.argv.includes('--quick'),
  original = process.argv.includes('--png');
const catalog = !fs.existsSync(path.join(cache, 'assets.json')) ? {} : require('./pack/assets.json');
const digest = (b) => require('node:crypto').createHash('sha256').update(b).digest('hex');
let packed = 0;
for (const f of fs.readdirSync(assets).sort())
  if (f.endsWith('.png')) {
    const key = f.slice(0, -4);
    rel[key] = 'art/' + f;
    if (onlyIndex && !inkSheets.has(key)) continue;
    const alt = path.join(cache, key + '.webp'),
      meta = catalog[key];
    const source = fs.readFileSync(path.join(assets, f));
    let bin = source,
      format = 'png';
    if (meta && digest(bin) === meta.png && fs.existsSync(alt)) {
      const b = fs.readFileSync(alt);
      if (digest(b) === meta.webp) {
        format = 'webp';
        bin = b;
        if (!original) packed++;
      }
    }
    if (inkSheets.has(key)) paper[key] = 'data:image/' + format + ';base64,' + bin.toString('base64');
    if (!onlyIndex)
      data[key] = original
        ? 'data:image/png;base64,' + source.toString('base64')
        : paper[key] || 'data:image/' + format + ';base64,' + bin.toString('base64');
  }
function make(manifest) {
  return template
    .replace('%%CSS%%', () => style)
    .replace(
      '%%ART%%',
      () => JSON.stringify(manifest) + (manifest === rel ? ';\nconst printFallback=' + JSON.stringify(paper) : '')
    )
    .replace('%%PROGRAM%%', () => program);
}
fs.writeFileSync(path.join(base, 'index.html'), make(rel));
if (!onlyIndex)
  fs.writeFileSync(path.join(dist, original ? 'echeng-v07-original.html' : 'echeng-v07.html'), make(data));
console.log(
  'Compiled ' +
    authors.length +
    ' modules (' +
    program.length +
    ' chars) and ' +
    Object.keys(rel).length +
    ' atlases. ' +
    packed +
    ' assets packed for web.'
);
