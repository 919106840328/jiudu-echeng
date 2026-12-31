'use strict';
// Exercise the same keyboard and pointer bindings on the linked and single-file builds.
require('./browser-core.cjs')(async ({page,assert,ev,press,wait,freezeFrame,snap})=>{
  const check = async q => assert.ok(await ev('!!('+q+')'),q);
  const hold = async (key,n)=>{
    await page.keyboard.down(key);
    await ev('advanceTicks('+n+');draw();true');
    await page.keyboard.up(key);
  };
  const fit = async () => check(`[...document.querySelectorAll('.booklet,.leaf,.colophon')].every(el=>
      el.scrollWidth<=el.clientWidth+3 && el.scrollHeight<=el.clientHeight+4)`);
  await press('e'); await check("panel==='school'");
  await press('e'); await check("mode==='dialog'");
  await press('Escape'); await check("mode==='play' && zone==='street'");
  await press('m'); await check("panel==='folio' && !!ov.querySelector('.heroPrint')");
  await fit();
  await press('e'); await press('d'); await press('k');
  await check('db.stat[0]===0&&db.points===3');
  await press('e'); await press('d'); await press('e');
  await check('db.stat[0]===1&&db.points===2');
  await press('d'); await check("!!ov.querySelector('canvas.strip')");
  await press('w'); await press('f');
  await wait(300);
  await check("ov.innerText.includes('擒首摔') && zone==='street' && db.master[0]===0");
  await press('h'); await press('d'); await press('k');
  await check("panel==='folio' && !!ov.querySelector('.leaf-skills')");
  await press('e'); await check('schoolPracticing()');
  await press('Escape'); await press('k');
  await check("panel==='folio' && zone==='street' && db.stat[0]===1 && db.master[0]===0");
  await press('d'); await press('e'); await check("panel==='bag'");
  await fit(); await press('k'); await press('d'); await press('e');
  await check("panel==='map' && zone==='street'");
  await press('w'); await press('w');
  await check("mapSelection==='red' && zone==='street'");
  await press('k'); await press('k'); await check("mode==='play'");
  await freezeFrame();
  // No hostile spawns while checking the crossings. Movement still uses real key events.
  await ev("travel('street',0,true);nextSpawn=nextCar=1e7;advanceTicks(50);draw();true");
  const start=await ev('[player.x,player.y]');
  await page.mouse.click(290,402);
  await hold('ArrowLeft',15);
  assert.deepEqual(await ev('[player.x,player.y]'),start);
  for(const [k,id] of [['w','alley'],['w','red'],['s','alley'],['s','street']]){
    await hold(k,110);
    assert.equal(await ev('zone'),id,k+' -> '+id);
    await ev('nextSpawn=nextCar=1e7;advanceTicks(35);true');
  }
  await ev("travel('noodle',0,true);player.x=doors.find(h=>h.target==='food').x;player.y=scene.min+20;draw();true");
  await press('e'); await check("panel==='food'");
  await fit();
  const gold=await ev('db.coins');
  await press('e');
  await check('db.tasted.includes(0) && db.food[0]===1 && db.extra[2]===1');
  assert.equal(await ev('db.coins'),gold-8);
  await press('e'); assert.equal(await ev('db.coins'),gold-8);
  await press('d'); await press('e'); await check('db.food[0]===2');
  await check("streetMeal.active()");await press('k');
  await check("!streetMeal.active() && panel==='food' && db.food[0]===2");
  await press('k'); await check("mode==='play'");
  await press('m'); await fit(); await snap('unified-journal');
  await press('k');
  await page.reload(); await page.locator('[data-do="begin"]').waitFor({timeout:30000});
  await page.waitForFunction(()=>webReady,null,{timeout:30000});
  await press('e'); await check("mode==='play' && db.stat[0]===1 && db.extra[2]===1 && db.food[0]===2");
  console.log('Unified title, journal, meridians, reversible crossings, food and save reload OK');
}).catch(e=>{console.error(e);process.exitCode=1});
