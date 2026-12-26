const browserQA = require('./browser-core.cjs');
browserQA(async ({ page, ev, click, press, snap, freezeFrame, assert }) => {
  const step = (n) => ev('advanceTicks(' + n + ');draw();true');
  const go = async (z) => {
    await ev('travel("' + z + '",0,true);nextSpawn=nextCar=1e5;tipUntil=0;true');
    await step(180);
  };
  const meet = async (name) => {
    await ev("player.x=doors.find(d=>d.target==='" + name + "').x;player.y=scene.min+28;true");
    await press('e');
  };
  const at = (expr) => ev('!!(' + expr + ')').then((ok) => assert.ok(ok, expr));
  const checkFit = async () => {
    const b = await ev(
      "(()=>{let p=document.querySelector('.panel'),r=p.getBoundingClientRect();return [r.x,r.y,innerHeight-r.bottom,innerWidth-r.right,p.clientWidth-p.scrollWidth]})()"
    );
    assert(
      b.every((t) => t >= -3),
      JSON.stringify(b)
    );
  };
  await freezeFrame();
  await click('begin');
  await press('e');
  await click('skip');
  await step(35);
  await press('b');
  await click('till');
  await click('plans');
  for (let n = 0; n < 4; n++) {
    await click('choosePlan:' + n);
    await checkFit();
    await at("panel==='plans'&&db.coins===46");
    if (n === 2) await snap('planner');
  }
  await press('Escape');
  await go('alley');
  await meet('post');
  await click('dojo');
  await press('t');
  await step(88);
  await at("dojo.lesson==='wind'&&imminentHit(player,foes[0])");
  await snap('wind-cue');
  await press('l');
  await step(13);
  await snap('wind-turn');
  await press('k');
  await step(11);
  await at('dojo.passed===1&&db.xp===15&&player.hp===110');
  await snap('wind-return');
  await click('lesson');
  await at("dojo.lesson==='chain'");
  await step(1);
  await snap('dojo');
  await click('leaveDojo');
  await go('noodle');
  await meet('food');
  await click('jobs');
  await checkFit();
  await snap('jobs');
  await click('run:1');
  await step(25);
  await snap('run');
  await go('street');
  await ev("db.menus=['noodle'];orderFood(0);db.order.remain=2.58;player.x=463;player.y=415;true");
  await step(132);
  await snap('toss2');
  await step(29);
  await ev(
    "db.coins=235;db.medals=8;db.ranks={2:1};db.owned.push(5);db.acc=[0,5];db.schools=[true,true,true];db.master=[19,8,7];db.inner=0;db.level=4;db.stat=[2,1,1,1,2,3];db.extra=[1,0,1,1,2,0];db.points=2;db.tasted=[0,2];db.known.push('0-1','5-4');db.slots[5]=4;true"
  );
  await press('b');
  await snap('growth');
  await click('path');
  await ev('schoolDemoFrame(0.1)');
  await snap('school');
  const beforeChart = await ev('exportState()');
  await press('Tab');
  await at("schoolHall.form===1 && document.querySelector('[role=tab][aria-selected=true]').id==='school-tab-1'");
  await press('s');
  await click('schoolNode:5');
  await at("schoolHall.rank===2 && db.inner===0");
  await press('r');
  await at("schoolPracticing() && db.inner===1 && schoolRank()===2");
  await step(23);
  await press('e');
  await press('Shift+Tab');
  await at("panel==='school' && schoolHall.form===0");
  assert.equal(await ev('exportState()'), beforeChart);
  await click('outfits');
  await click('memorize:0');
  await snap('wardrobe');
  await go('market');
  await meet('store');
  await click('shop:6');
  await click('refine');
  await click('up:6');
  await snap('forgeShop');
  await press('Escape');
  await press('b');
  await click('till');
  await checkFit();
  await snap('budgetBook');
  await press('Escape');
  for (const [act, zoneName, fps] of [
    ['craneKick', 'foodlane', [17, 25, 33, 44, 52, 61, 74]],
    ['forge', 'street', [8, 11, 15, 18, 24, 30]],
    ['gate', 'wharf', [8, 16, 23]],
    ['storm', 'market', [11, 17, 25]],
    ['sixRay', 'market', [11, 16, 20, 25]]
  ]) {
    await go(zoneName);
    await ev(
      "db.showLevel=3;player.x=437;player.y=438;player.qi=200;player.dir=1;cam=12;tipUntil=0;db.stat.fill(0);db.extra.fill(0);player.hp=maxHp();player.sp=100;db.inner=-1;for(let j=0;j<4;j++){let f=spawn(['paper','stick','shade','stick'][j],player.x+64+j*51,412+j*16);f.hp=f.max=98;f.cd=5} true"
    );
    await ev(
      "{const k='" + act + "',id=moveKeys.findIndex(row=>row.includes(k));db.slots[id]=moveKeys[id].indexOf(k);true}"
    );
    if (act === 'sixRay') {
      await page.keyboard.down('l'); await page.waitForTimeout(255); await page.keyboard.up('l');
    }
    else {
      await page.keyboard.down('l');
      await press(act === 'forge' || act === 'gate' ? 'j' : 'k');
      await page.keyboard.up('l');
    }
    let last = 0;
    for (const n of fps) {
      await step(n - last);
      last = n;
      await snap('hero-' + act + n);
    }
  }
  await go('qin');
  await ev("mark('bell');mark('fullWin');db.traces=['jab','kick','round'];true");
  await meet('strings');
  await click('silver');
  await snap('lakeGuide');
  await click('beginMoon');
  await click('skip');
  await step(93);
  await at('lake&&lake.locked');
  await snap('lakeFirst');
  await press('Space');
  await step(11);
  await snap('lakeJump');
  await step(65);
  const cue = () =>
    ev('for(let i=0;i<300&&lake&&(lake.wait>0||lake.done||lake.q<.63);i++)advanceTicks(1);draw();true');
  for (let i = 0; i < 2; i++) {
    await cue();
    await press('Space');
    await step(38);
  }
  await step(80);
  await at("mode==='dialog'&&flag('mirrorWon')");
  await snap('lakeBack');
  await click('skip');
  await go('qin');
  await ev('player.x=703;player.dir=1;player.y=426;true');
  await page.keyboard.down('l'); await page.waitForTimeout(255); await page.keyboard.up('l');
  await step(14);
  await snap('waterStep');
  console.log('Gamepad-style menus, exact evasion followup and growth screens OK');
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
