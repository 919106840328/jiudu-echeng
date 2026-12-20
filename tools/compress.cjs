// Optional offline distribution packer. Keeps every source PNG intact, full size.
// Omit this command when working without sharp. build.cjs independently validates
// the source and cache fingerprints, and uses the PNG whenever the cache is stale.
const fs = require('node:fs'),
  path = require('node:path'),
  hash = require('node:crypto'),
  assert = require('node:assert/strict');
let sharp;
try {
  sharp = require('sharp');
} catch {
  console.error('Optional packer needs sharp. Run node build.cjs --png for a dependency-free build.');
  process.exit(1);
}
const root = path.join(__dirname, '..'),
  src = path.join(root, 'art'),
  dest = path.join(root, 'pack');
const sum = (buf) => hash.createHash('sha256').update(buf).digest('hex');
async function pack() {
  fs.mkdirSync(dest, { recursive: true });
  const records = {},
    files = fs
      .readdirSync(src)
      .filter((f) => f.endsWith('.png'))
      .sort();
  const total = [0, 0];
  for (const name of files) {
    const input = fs.readFileSync(path.join(src, name)),
      info = await sharp(input).metadata();
    const q = info.hasAlpha ? 96 : 94;
    const encoded = await sharp(input)
      .webp({ quality: q, alphaQuality: 100, effort: 5, smartSubsample: true })
      .toBuffer();
    const b = await sharp(encoded).metadata();
    assert.equal(b.width, info.width);
    assert.equal(b.height, info.height);
    const original = await sharp(input).ensureAlpha().raw().toBuffer(),
      compressed = await sharp(encoded).ensureAlpha().raw().toBuffer();
    let error = 0,
      alpha = 0;
    for (let i = 0; i < original.length; i += 4) {
      const opacity = original[i + 3] / 255;
      assert.equal(compressed[i + 3], original[i + 3]);
      alpha += opacity;
      for (let n = 0; n < 3; n++) error += Math.abs(original[i + n] - compressed[i + n]) * opacity;
    }
    const diff = +(error / (alpha * 3)).toFixed(3);
    const key = name.slice(0, -4);
    fs.writeFileSync(path.join(dest, key + '.webp'), encoded);
    records[key] = {
      png: sum(input),
      webp: sum(encoded),
      pngBytes: input.length,
      webpBytes: encoded.length,
      width: b.width,
      height: b.height,
      quality: q,
      visibleMeanAbsoluteError: diff
    };
    total[0] += input.length;
    total[1] += encoded.length;
    console.log(name + ' → ' + Math.round(encoded.length / 1024) + ' KiB  •  avg ' + diff + '/255');
  }
  fs.writeFileSync(path.join(dest, 'assets.json'), JSON.stringify(records, null, 2) + '\n');
  console.log('PNG → WebP', total[0], total[1], Math.round((1000 * total[1]) / total[0]) / 10 + '%');
}
pack().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
