const browserQA = require('./browser-core.cjs');
browserQA(async ({ ev, wait, click, press, snap, freezeFrame, page, out, assert, browser }) => {
  const draw = async (label, expression) => {
    await ev('{' + expression + ';draw();true}');
    await snap(label);
  };
  await snap('cover');
  await click('begin');
  await snap('schools');
  await press('e');
  await snap('prologue');
  await click('skip');
  await freezeFrame();
  const stage = (z) => "travel('" + z + "',0,true);nextSpawn=nextCar=1e7;tipUntil=0;advanceTicks(180)";
  await draw('street', stage('street'));
  await draw('earlyShop', "travel('noodle');interact(doors.find(x=>x.target==='food'))");
  await draw('wok', "workshopStart('wok');mini.elapsed=.86");
  await draw('film', stage('red') + ";workshopStart('film',0);mini.selected=1;mini.cursor=4");
  for (const zone of [
    'red',
    'market',
    'alley',
    'pier',
    'wharf',
    'foodlane',
    'qin',
    'tower',
    'noodle',
    'video',
    'comic',
    'soup'
  ])
    await draw(zone, stage(zone));
  for (const [k, z, t] of [
    ['jab', 'street', 0.093],
    ['gate', 'alley', 0.28],
    ['swallow', 'red', 0.28],
    ['returning', 'pier', 0.34],
    ['forge', 'street', 0.246],
    ['storm', 'market', 0.26],
    ['wheelFire', 'wharf', 0.27],
    ['thunder', 'foodlane', 0.218],
    ['sixRay', 'market', 0.4],
    ['point', 'pier', 0.132]
  ]) {
    await draw(
      'fight-' + k,
      stage(z) +
        ';player.x=scene.width*.43;player.y=420;player.dir=1;cam=player.x-405;player.z=' +
        (['wheelFire', 'thunder'].includes(k) ? 87 : 0) +
        ";for(let i=0;i<3;i++){let f=spawn(['stick','paper','shade'][i],player.x+" +
        (k === 'returning' || k === 'sixRay' ? 173 : 57) +
        "+i*89,410+i*21);f.cd=4;f.hp=f.max=180}advanceTicks(0);attack('" +
        k +
        "');for(let j=0;j<65&&player.a&&player.a.t<" +
        t +
        ';j++)advanceTicks(1)'
    );
  }
  await draw('stat', stage('street') + ";inventory('stats')");
  await draw('path', "db.master=[19,14,5];db.inner=1;inventory('path')");
  await draw('rewards', "inventory('stamps')");
  await draw('refine', stage('market') + ";inventory('refine')");
  await draw('till', "inventory('till')");
  await draw('menu', 'pause()');
  await draw('map', 'mapPage()');
  await draw('toss', stage('street') + ";db.menus=['noodle'];orderFood(0);advanceTicks(581)");
  const names = [
    'cover',
    'prologue',
    'street',
    'alley',
    'pier',
    'market',
    'red',
    'qin',
    'tower',
    'earlyShop',
    'wok',
    'film',
    'stat',
    'path',
    'rewards',
    'refine',
    'till',
    'menu',
    'map',
    'toss',
    'fight-jab',
    'fight-gate',
    'fight-swallow',
    'fight-forge',
    'fight-storm',
    'fight-wheelFire',
    'fight-thunder',
    'fight-sixRay',
    'fight-returning',
    'fight-point'
  ];
  const fs = require('node:fs'),
    path = require('node:path');
  const look = await browser.newPage();
  await look.setViewportSize({ width: 1248, height: 805 });
  for (let i = 0; i < names.length; i += 6) {
    const html =
      '<html><style>*{margin:0}body{background:#18232a;display:grid;grid-template-columns:repeat(2,624px);grid-auto-rows:268px}img{max-width:100%;max-height:266px;justify-self:center}</style>' +
      names
        .slice(i, i + 6)
        .map((s) => '<img src="' + s + '.png">')
        .join('') +
      '</html>';
    const filepath = path.join(out, 'audit.html');
    fs.writeFileSync(filepath, html);
    await look.goto(require('node:url').pathToFileURL(filepath).href + '?' + i);
    await look.waitForTimeout(170);
    await look.screenshot({ path: path.join(out, 'audit' + i / 6 + '.png') });
  }
}).catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
