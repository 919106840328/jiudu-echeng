// Run from any directory. The optional Playwright scripts are separate.
const fs = require('node:fs'),
  child = require('node:child_process'),
  path = require('node:path');
const root = path.resolve(__dirname, '..');
const scripts = [
  'logic',
  'coverage',
  'jiudu94',
  'grapple',
  'safety',
  'dojo',
  'v06',
  'growth',
  'stage',
  'storybook',
  'wind',
  'plans',
  'pay',
  'walk',
  'lake',
  'press',
  'balance'
];
function exec(args) {
  const result = child.spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', windowsHide: true });
  if (result.status !== 0) {
    process.stderr.write((result.stdout || '') + (result.stderr || String(result.error || '')));
    process.exit(result.status || 1);
  }
  return result.stdout;
}
for (const name of scripts) {
  const result = exec(['tests/sim.cjs', name + '.js']);
  console.log('✓ ' + name);
  if (process.argv.includes('--details')) console.log(result.trim());
}
const schools = ['school-combat', 'school-growth', 'school-teachers', 'school-hall', 'school-arts', 'street-battle',
  'street-stall', 'traffic-life', 'street-scenery','wards08','motion'];
for (const name of schools) {
  const result = exec(['tests/sim.cjs', name + '.cjs']);
  console.log('✓ ' + name);
  if (process.argv.includes('--details')) console.log(result.trim());
}
console.log(exec(['tools/catalog.cjs', '--check']).trim());
console.log('OK · ' + (scripts.length + schools.length) + ' logic suites + exported data.');
