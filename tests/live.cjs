const browserQA = require('./browser-core.cjs');
browserQA(async ({ page, wait, ev, click, press, snap, url, freezeFrame, assert, base, out }) => {
  const fs = require('node:fs'),
    path = require('node:path');
  const errors = [];
  const tick = async (n = 1) => ev('advanceTicks(' + n + ');draw();true');
  const keyHold = async (k, n) => {
    await page.keyboard.down(k);
    await tick(n);
    await page.keyboard.up(k);
  };
  const check = async (expr) => assert.equal(await ev('Boolean(' + expr + ')'), true, expr);
  const position = async (action) =>
    ev('player.x=doors.find(h=>h.target==="' + action + '").x;player.y=scene.min+35;tipUntil=0;draw();true');
  const fit = async (label, permittedScroll = true) => {
    const state = await ev(
      "(()=>{const box=document.querySelector('.panel,.dialog,.subtitle,.film-fork,.film-end');if(!box)return null;const r=box.getBoundingClientRect();return [box.scrollWidth-box.clientWidth,r.x,r.y,r.bottom-innerHeight,r.right-innerWidth]})()"
    );
    if (state && (state[0] > 3 || state[1] < -1 || state[2] < -1 || state[3] > 2 || state[4] > 2))
      errors.push([label, state]);
  };
  const setStage = async (z) =>
    ev("travel('" + z + "',0,true);nextSpawn=nextCar=1e7;advanceTicks(186);tipUntil=0;draw();true");
  await freezeFrame();
  await press('Enter');
  await check("panel==='school'");
  await fit('choose first school');
  await press('e');
  await check("mode==='dialog'");
  await fit('first conversation');
  await press('Escape');
  await check("mode==='play'&&zone==='street'&&player.qi===100");
  await tick(32);
  await position('noodle');
  await press('e');
  await check("mode==='play'&&zone==='street'");
  await keyHold('w', 33);
  await check("zone==='noodle'&&mode==='play'&&db.menus.length===0");
  await tick(26);
  await position('food');
  await press('e');
  await check("panel==='food'&&db.menus.includes('noodle')");
  await fit('food');
  await snap('street-breakfast');
  // The festival and meal overlays use their own clock. Step the meal's
  // animation while the normal gameplay loop stays frozen.
  await ev('window.requestAnimationFrame=cb=>{window.mealFrame=cb;return 0};true');
  await click('eat:0');
  await check('db.tasted[0]===0&&db.extra[2]===1');
  await check("streetMeal.active()");
  await ev(`(()=>{
    const ctx=document.getElementById('cutIn').getContext('2d');
    window.plates=[];
    const draw=ctx.drawImage.bind(ctx);
    ctx.drawImage=(sheet,x,...args)=>{
      if(sheet===images.neighborhood)plates.push(x);
      draw(sheet,x,...args);
    };
    for(let i=0;i<=5;i++)mealFrame(1000+100*i);
  })()`);
  await snap('street-noodles');
  await ev('for(let i=6;i<=12;i++)mealFrame(1000+100*i);window.requestAnimationFrame=()=>0;true');
  const plates=await ev('plates');
  assert.equal(plates.length,13);
  assert.equal(new Set(plates).size,3);
  assert.equal(plates[9],plates[12]);
  await snap('street-empty-bowl');
  await press('k');
  await check("!streetMeal.active() && panel==='food'");
  await click('wok');
  await fit('wok guide');
  await click('kitchen:slow');
  await check("mode==='mini'&&mini.slow");
  await tick();await snap('street-wok');
  await ev('mini.elapsed=mini.targets[0]*1.48*1.63;mini.last=performance.now();true');
  await press('j');
  await check('mini.grades[0]>=1');
  await press('Escape');
  await keyHold('s', 92);
  await check("zone==='street'");
  await tick(26);
  await position('comic');
  await keyHold('w', 34);
  await check("zone==='comic'");
  await position('book');
  await press('e');
  await click('slot:5');
  const wallet = await ev('db.coins');
  await click('buy:3');
  assert.equal(await ev('db.coins'), wallet - 16);
  await check('known(5,3)&&known(5,4)&&db.slots[5]===3');
  await fit('book');
  await check("streetMeal.active()"); await press('k');
  await check("!streetMeal.active() && panel==='book'");
  await press('Escape');
  await keyHold('s', 81);
  await tick(27);
  await check("zone==='street'");
  await press('p');
  const balance = await ev('db.coins - menuFood[2][1] - fee()');
  await click('order:2');
  assert.equal(await ev('db.coins'), balance);
  await check('db.order.item===2');
  await ev('nextSpawn=nextCar=1e7;vehicle=null;foes=[];true');
  await tick(576);
  await check('parcel&&parcel.t>0');
  await snap('order-arc');
  await tick(37);
  await check('!db.order&&db.food[2]===2&&db.delivered===1');
  await press('b');
  await fit('stats');
  await press('s');
  await check("document.activeElement.tagName==='BUTTON'");
  await press('k');
  await press('Escape');
  await check("panel==='pause'");
  await fit('pause');
  await click('routes');
  await fit('future');
  await snap('future');
  await click('glimpse:1');
  await fit('paris');
  await snap('paris');
  await click('routes');
  await click('studioReel');
  await click('studioReel:demo');
  await click('cut:demo');
  const fast = async () =>
    ev("while(projection.line<cinemaData(projection.id).pieces.length&&projection.id==='fork')filmForward();true");
  await fast();
  await fit('fork');
  await snap('fork');
  await press('1');
  await check("projection.id==='chase'");
  await snap('nightStill');
  await ev('for(let i=0;i<36;i++)filmForward();true');
  await check("projection.ending==='badEnd'&&projection.endingLines.length===7");
  await click('rewind');
  await fast();
  await press('2');
  await check("projection.id==='listen'");
  await ev("for(let i=0;i<17&&projection.id!=='call';i++)filmForward();filmForward();true");
  await snap('dawnStill');
  await fit('dawnStill');
  await press('Escape');
  await check("mode==='play'&&db.delivered===1");
  assert.equal(await ev('db.coins'), balance);
  await press('Escape');
  await click('transfer');
  const savePath = path.join(out, 'sample.json');
  const grab = page.waitForEvent('download');
  await click('saveFile');
  await (await grab).saveAs(savePath);
  let saved = JSON.parse(fs.readFileSync(savePath, 'utf8'));
  assert.equal(saved.revision, 8);
  assert.equal(saved.state.coins, balance);
  await page
    .locator('#fileIn')
    .setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"revision": 0}') });
  await wait(95);
  await check("panel==='transfer'&&importDraft===null");
  assert.equal(await ev('db.coins'), balance);
  await page.locator('#fileIn').setInputFiles(savePath);
  await page.locator('[data-do=applyFile]').waitFor();
  await check("panel==='confirmSave'");
  assert.equal(await ev('importDraft.coins'), balance);
  await click('applyFile');
  assert.equal(await ev('db.coins'), balance);
  await check("db.known.includes('5-3')&&db.slots[5]===3&&db.food[2]===2");
  await setStage('market');
  await ev('db.coins=500;db.medals=19;db.owned=charms.map((_,i)=>i);db.feather=true;inventory("charm");true');
  await fit('charm');
  await snap('charms');
  await click('back');
  await position('store');
  await press('e');
  await fit('store');
  await snap('stock');
  await click('refine');
  await fit('refine');
  await click('up:3');
  await check('db.ranks[3]===1');
  await press('Escape');
  await setStage('foodlane');
  await position('stage');
  await press('e');
  await click('respond:2');
  for (let n = 0; n < 3; n++) {
    await click('house');
    await fit('house');
    if (n === 1) await snap('theatreBudget');
    await click('prepare:' + n);
    await click('donate:' + n);
    await click('skip');
    if (n !== 2) await press('e');
  }
  await check('db.showLevel===3&&player.qi===200');
  await tick(145);
  await snap('parade');
  // The slot now carries a school variation. Select the original through
  // the shipped menu before testing all three beats of the theatre reward.
  await check("schoolArts.enabled(db.inner,1) && tip.includes(schoolArtBook[db.inner].super)");
  await press('h'); await press('v'); await press('e');
  await check("!schoolArts.enabled(db.inner,1) && db.slots[3]===5");
  await press('k'); await press('k');
  await ev(
    "player.x=496;player.y=430;player.dir=1;cam=131;tipUntil=0;for(let i=0;i<4;i++){let f=spawn(['stick','shade','paper','stick'][i],player.x+74+54*i,411+i*16);f.hp=f.max=176;f.cd=3} ;true"
  );
  await page.keyboard.down('l');
  await press('k');
  await page.keyboard.up('l');
  await tick(1);
  await check("player.a.kind==='craneKick'&&player.qi<=blueRegen()/60");
  await tick(23);
  await check("player.a.kind==='craneKick'");
  await snap('crane-live');
  await tick(18);
  await snap('crane-live2');
  await tick(70);
  await snap('payout');
  await setStage('red');
  await position('studio');
  await press('e');
  await click('develop:0');
  await check("mini.kind==='film'");
  const first = await ev('mini.tiles.indexOf(0)');
  await press('j');
  await check('mini.selected===0');
  for (let k = 0; k < first % 3; k++) await press('d');
  for (let k = 0; k < Math.floor(first / 3); k++) await press('s');
  await press('j');
  await check('mini.tiles[0]===0&&mini.turns===1');
  await press('Escape');
  await press('Escape');
  await click('title');
  await page.reload();
  await page.locator('[data-do=begin]').waitFor({ timeout: 26000 });
  await page.waitForFunction(()=>webReady,null,{timeout:30000});
  await check('db.showLevel===3&&db.ranks[3]===1&&db.delivered===1');
  assert.deepEqual(errors, []);
  console.log(
    'Live keyboard, real menus, JSON download/import, QA stills, balance, crown & main mini controls, new game reload OK'
  );
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
