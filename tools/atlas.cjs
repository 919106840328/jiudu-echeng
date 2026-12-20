'use strict';
// Builds a standalone, read-only field guide. No package install, network or access to player storage.
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  crypto = require('node:crypto'),
  { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'),
  read = (f) => fs.readFileSync(path.join(root, f), 'utf8'),
  digest = (b) => crypto.createHash('sha256').update(b).digest('hex');
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const span = (s) =>
  escape(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a rel="noreferrer" target="_blank" href="$2">$1</a>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
// The project uses a small, known subset of Markdown. Only render text, tables and https links.
function doc(file, name) {
  const lines = read('docs/' + file + '.md').split(/\r?\n/),
    toc = [],
    html = [];
  const cells = (line) =>
    line
      .trim()
      .slice(1, -1)
      .split('|')
      .map((x) => x.trim());
  for (let i = 0; i < lines.length; ) {
    let line = lines[i++].trim();
    if (!line || line.startsWith('<!--')) continue;
    if (/^(~~~|```)/.test(line)) {
      let code = [];
      while (i < lines.length && !lines[i].startsWith(line.slice(0, 3))) code.push(lines[i++]);
      i++;
      html.push('<pre>' + escape(code.join('\n')) + '</pre>');
      continue;
    }
    let h = line.match(/^(#{1,4})\s+(.+)/);
    if (h) {
      const l = h[1].length,
        id = l === 2 ? 'ch' + (toc.length + 1) : '';
      if (id) toc.push([id, escape(h[2])]);
      html.push(`<h${l}${id ? ' id="' + id + '"' : ''}>${span(h[2])}</h${l}>`);
      continue;
    }
    if (/^\|.*\|$/.test(line)) {
      let table =
        '<div class="tablewrap"><table><thead><tr>' +
        cells(line)
          .map((x) => '<th>' + span(x) + '</th>')
          .join('') +
        '</tr></thead><tbody>';
      if (lines[i] && /^\|[\s|:-]+\|$/.test(lines[i].trim())) i++;
      while (lines[i] && /^\|.*\|$/.test(lines[i].trim()))
        table +=
          '<tr>' +
          cells(lines[i++])
            .map((x) => '<td>' + span(x) + '</td>')
            .join('') +
          '</tr>';
      html.push(table + '</tbody></table></div>');
      continue;
    }
    if (/^(- |\d+\. )/.test(line)) {
      const ul = line.startsWith('- '),
        tag = ul ? 'ul' : 'ol',
        test = ul ? /^- / : /^\d+\. /;
      let items = [span(line.replace(test, ''))];
      while (lines[i] && test.test(lines[i])) items.push(span(lines[i++].replace(test, '')));
      html.push(`<${tag}><li>${items.join('</li><li>')}</li></${tag}>`);
      continue;
    }
    if (line.startsWith('>')) html.push('<blockquote>' + span(line.slice(1).trim()) + '</blockquote>');
    else if (line === '---') html.push('<hr>');
    else html.push('<p>' + span(line) + '</p>');
  }
  return { name, toc, html: html.join('\n') };
}
const docs = Object.fromEntries(
  [
    ['GVD', '游戏方案 GVD'],
    ['GDD', '系统设计 GDD'],
    ['Story', '剧本 · 含剧透'],
    ['HANDOFF', '开发交接']
  ].map(([id, title]) => [id, doc(id, title)])
);
const icons = JSON.parse(
  execFileSync(process.execPath, ['tests/sim.cjs', 'rects.js'], { cwd: root, encoding: 'utf8' })
);
const art = {},
  packed = fs.existsSync(path.join(root, 'pack/assets.json')) ? require('../pack/assets.json') : {};
for (let id of ['cover', 'alley', ...Object.keys(icons)]) {
  const orig = fs.readFileSync(path.join(root, 'art/' + id + '.png')),
    file = path.join(root, 'pack/' + id + '.webp'),
    alt = fs.existsSync(file) && fs.readFileSync(file);
  const good = alt && digest(orig) === packed[id]?.png && digest(alt) === packed[id]?.webp;
  art[id] = 'data:image/' + (good ? 'webp' : 'png') + ';base64,' + (good ? alt : orig).toString('base64');
}
const payload = JSON.stringify({
  book: require('../data/catalog.json'),
  budget: require('../data/budget.json'),
  motion: require('../data/motions.json'),
  docs,
  art,
  icons
}).replace(/</g, '\\u003c');
const program = read('src/strip.js') + '\n' + read('guide/atlas.js');
new vm.Script(program, { filename: 'atlas.js' });
const make = (game) =>
  read('guide/template.html')
    .replace('%%STYLE%%', () => read('guide/atlas.css'))
    .replace('%%GAME%%', () => game)
    .replace('%%PROGRAM%%', () => program)
    .replace('%%PAYLOAD%%', () => payload);
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(root, 'guide.html'), make('index.html'));
const standalone = make('echeng-v07.html');
fs.writeFileSync(path.join(dist, 'echeng-v07-atlas.html'), standalone);
if (process.argv.includes('--workspace')) {
  const out = path.resolve(root, '../../outputs');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'echeng-v07-atlas.html'), standalone);
  for (const id of Object.keys(docs))
    fs.copyFileSync(
      path.join(root, 'docs', id + '.md'),
      path.join(out, 'echeng-v07-' + (['GVD', 'GDD'].includes(id) ? id : id.toLowerCase()) + '.md')
    );
}
console.log(
  `Field guide: ${Buffer.byteLength(standalone)} bytes. ${Object.values(docs).reduce((n, d) => n + d.toc.length, 0)} chapters. No live save access.`
);
