'use strict';
// A new journey and a nested journal page, with no alterations to the player's world.
require('./browser-core.cjs')(async ({page,assert,ev,press,freezeFrame,snap})=>{
  page.on('request',req=>assert.ok(!/^https?:/.test(req.url()),'Offline check failed'));
  await press('e');await press('e');
  await press('Escape');
  await freezeFrame();
  await ev('advanceTicks(18);draw();true');
  await snap('v08-first');
  const snapshot=()=>ev("JSON.stringify([zone,live,player.x,player.y,db,foes.map(f=>[f.id,f.hp]),vehicle?.t])");
  const old=await snapshot();
  const fit=async()=>assert.deepEqual(await ev(`[...document.querySelectorAll('.booklet,.leaf,.routePage,.rows,.colophon')].filter(el=>el.scrollHeight>el.clientHeight+3||el.scrollWidth>el.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight])`),[]);
  for(const k of ['m','a','a','w','e']) await press(k);
  assert.equal(await ev("!!ov.querySelector('.leaf-surroundings')"),true);
  for(const [width,height] of [[1366,768],[960,540],[844,390],[390,844]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(100);
    if(width===1366)await snap('v08-notes');
    for(let i=0;i<6;i++) {
      assert.equal(await ev("ov.querySelector('.routePage [data-ink]').dataset.idx"),['street','alley','wharf','pier','market','foodlane'][i]);
      await fit();await press(i%2?'s':'e');
    }
  }
  await press('k');assert.equal(await ev("!!ov.querySelector('.leaf-atlas')"),true);
  await fit();await press('k');
  assert.equal(await ev('mode'),'play');assert.equal(await snapshot(),old);
  console.log('Six field notes, four viewport sizes, pause, return and untouched journey OK');
}).catch(e=>{ console.error(e);process.exitCode=1; });
