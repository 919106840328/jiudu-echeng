'use strict';
// Optional JPEG embedding for the reading edition. Keep every original QA frame and original game texture.
// Images are encoded at the source resolution. No resizing or re-drawing.
const fs = require('node:fs'),
  path = require('node:path'),
  sharp = require('sharp');
const base = path.resolve(__dirname, '..'),
  cache = path.join(base, 'qa/book-images');
const stills =
  'atlas-intro street map 844-street hero-forge8 hero-forge18 hero-forge30 wind-cue wind-return flip wardrobe earlyShop growth school hero-craneKick61 planner budgetBook run toss2 pier wok film edition0 edition1 edition2 edition3 qin lakeJump tower parade prologue print-street nightStill dawnStill future paris'.split(
    ' '
  );
(async () => {
  fs.mkdirSync(cache, { recursive: true });
  for (const p of ['art/cover', ...stills.map((q) => 'qa/' + q)]) {
    let src = path.join(base, p + '.png'),
      dest = path.join(cache, path.basename(p) + '.jpg');
    const meta = await sharp(src).metadata();
    const result = await sharp(src).jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(dest);
    if (meta.width !== result.width || meta.height !== result.height)
      throw new Error('Changed source geometry: ' + p);
  }
  console.log(stills.length + 1, 'stills encoded for PDF at original resolution');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
