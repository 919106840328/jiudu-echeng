const browserQA = require('./browser-core.cjs');
async function play(width, height) {
  return browserQA(
    async ({ page, press, freezeFrame, ev, assert, snap, wait }) => {
      const tap = async (a) =>
        page
          .locator('[data-do="' + a + '"]')
          .first()
          .tap();
      const tick = async (n) => ev('advanceTicks(' + n + ');draw();true');
      const err = [];
      const fit = async (s) => {
        const st = await ev(
          "(()=>{let a=document.querySelector('.panel,.dialog,.subtitle,.film-fork');if(!a)return 0;let b=a.getBoundingClientRect();return [Math.round(a.scrollWidth-a.clientWidth),Math.round(b.left),Math.round(b.top),Math.round(b.bottom-innerHeight),Math.round(b.right-innerWidth)]})()"
        );
        if (st && (st[0] > 4 || st[1] < -1 || st[2] < -2 || st[3] > 2 || st[4] > 2)) err.push([s, st]);
      };
      const capture = async (n) => snap(width + '-' + n);
      await freezeFrame();
      await capture('cover');
      await tap('begin');
      assert.equal(await ev('panel'),'school');
      await tap('schoolOK');
      await fit('dialog');
      await tap('skip');
      await ev('nextCar=nextSpawn=1e6;true');
      await tick(185);
      assert.ok(await page.locator('#touch').isVisible());
      await capture('street');
      const boxes = await ev(
        "Array.from(document.querySelectorAll('#touch button')).map(el=>{let b=el.getBoundingClientRect();return [el.id,b.x,b.y,b.right,b.bottom]})"
      );
      for (const [name, x, y, r, b] of boxes) {
        assert.ok(x >= 0 && y >= 0 && b <= height && r <= width, name + ' is out of view');
      }
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const [a, x, y, r, b] = boxes[i],
            [u, v, w, h, k] = boxes[j];
          const dx = (x + r - v - h) / 2,
            dy = (y + b - w - k) / 2;
          assert.ok(Math.hypot(dx, dy) > (r - x + h - v) * 0.436, a + ' overlaps ' + u);
        }
      // Touch is for combat, menus and minigames. Travel requires WASD.
      const meet=async(target)=>{
        await ev("player.x=doors.find(d=>d.target==='"+target+"').x;player.y=scene.min+28;true");
        await press('e');
      };
      const go=async(z)=>{
        await ev("travel('"+z+"',0,true);nextSpawn=nextCar=Infinity;true");await tick(34);
      };
      assert.equal(await page.locator('#stick').isVisible(),false);
      const at=await ev('[player.x,player.y]');
      const view=await page.locator('#view').boundingBox();
      await page.touchscreen.tap(view.x+.24*view.width,view.y+.58*view.height);
      await tick(14);assert.deepEqual(await ev('[player.x,player.y]'),at);
      await page.locator('#tKeyJ').tap();await tick(1);
      assert.ok(await ev('!!player.a&&player.a.normal'));await tick(45);
      await ev("Object.assign(spawn('stick',player.x+49,player.y),{cd:10});true");
      await page.locator('#tL').tap();await tick(15);
      assert.ok(await ev('!!grappleState.grip'));
      await page.locator('#tKeyK').tap();await tick(47);
      assert.ok(await ev('!grappleState.grip'));
      await go('street');
      await page.keyboard.down('a');await tick(85);await page.keyboard.up('a');
      await page.keyboard.down('w');await tick(56);await page.keyboard.up('w');
      assert.equal(await ev('zone'),'noodle');
      await meet('food');
      assert.equal(await ev('panel'),'food');
      await fit('menu');
      await capture('food');
      await tap('wok');
      await fit('wok');
      await tap('kitchen');
      await ev('mini.elapsed=.54;draw();true');
      await capture('wok');
      const rect = await page.locator('#view').boundingBox();
      await page.touchscreen.tap(rect.x + rect.width * 0.24, rect.y + rect.height * 0.58);
      assert.equal(await ev('mini.grades.length'), 1);
      await tap('quitMini');
      await press('b');
      await fit('stats');
      await tap('till');
      await fit('account');
      await tap('plans');
      await fit('plan');
      await tap('choosePlan:2');
      await fit('plan-qi');
      await capture('planner');
      await press('Escape');await press('h');await fit('path');
      await press('Escape');await press('Escape');await tap('stamps');
      await fit('stamps');await press('Escape');await press('Escape');
      await fit('pause');
      await capture('pause');
      await tap('routes');
      await fit('towns');
      await tap('glimpse:2');
      await fit('ny');
      await tap('routes');
      await tap('studioReel');
      await tap('cut:local');
      await fit('subtitles');
      await capture('subtitles');
      for (let i = 0; i < 3; i++) await tap('nextFilm');
      await fit('choice');
      await tap('fork:listen');
      await tap('stopFilm');
      await press('Escape');await tap('map');await fit('map');
      await go('red');await meet('studio');
      assert.equal(await ev('panel'), 'workshop');
      await fit('film');
      await tap('develop:0');
      await page.touchscreen.tap(rect.x + rect.width * 0.13, rect.y + rect.height * 0.22);
      await page.touchscreen.tap(rect.x + rect.width * 0.29, rect.y + rect.height * 0.22);
      assert.equal(await ev('mini.turns'), 1);
      await tap('quitMini');
      await go('alley');await meet('post');await tap('dojo');
      await tap('lesson');
      await tick(88);
      await capture('dodge');
      await page.locator('#tL').tap();
      await tick(13);
      await page.locator('#tKeyK').tap();
      await tick(22);
      assert.equal(await ev('dojo.passed'), 1);
      await tap('leaveDojo');
      console.log('Touch tests ' + width + ' x ' + height, err);
      assert.deepEqual(err, []);
    },
    { viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }
  );
}
(async () => {
  for (let size of [
    [844, 390],
    [390, 844]
  ])
    await play(...size);
})().catch((e) => {
  console.error(e.stack);
  process.exitCode = 1;
});
