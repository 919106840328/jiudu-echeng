'use strict';
// A separate browser context. Simulate an existing revision-8 save, then
// exercise the regular menu and input queue, including the actual audio bus.
require('./browser-core.cjs')(async ({page,ev,wait,press,freezeFrame,snap,assert})=>{
  const step = n=>ev('advanceTicks('+n+');draw();true');
  const pair = async k=>{
    await page.keyboard.down('l');
    await press(k);
    await page.keyboard.up('l');
  };
  await freezeFrame();
  await press('Enter');await press('e');await press('Escape');
  assert.equal(await ev('zone'), 'street');
  const first=await ev('localStorage.getItem(storeKey)');
  await press('h');await press('v');
  for(let i=0;i<3;i++){
    for(let n=1;n>=0;n--){
      assert.deepEqual(await ev('[schoolHall.form,schoolHall.art]'),[i,n]);
      await ev(i===2 && !n ? 'schoolDemoFrame(1.59);true' : 'schoolDemoFrame(.92);true');
      assert.equal(await ev('schoolHall.demo.foes[0].hp < 99999'),true);
      await snap('arts-hall-'+i+'-'+n);
      await press('r');await step(2);
      if(n){
        await pair('k');await step(36);
        assert.equal(await ev('player.a?.ultimate'),true);
      }
      await press('r');await step(1);await press('e');
      assert.equal(await ev('localStorage.getItem(storeKey)'),first);
      await press('s');
    }
    await press('d');
  }
  await press('k');await press('k');
  await ev(`{
    const old=JSON.parse(localStorage.getItem(storeKey));
    delete old.originalArts;
    old.schools=[true,true,true];old.inner=0;
    old.known.push('2-8','3-5');old.slots[3]=5;
    localStorage.setItem(storeKey,JSON.stringify(old));
    read();title();
  }true`);
  await press('e');
  assert.equal(await ev('db.originalArts.length'),6);
  assert.equal(await ev('mode'), 'play');
  await ev(`window.meterArts=ac.createAnalyser();
    meterArts.fftSize=4096;mix23.master.connect(meterArts);
    window.artPeak=()=>{const v=new Float32Array(meterArts.fftSize);
    meterArts.getFloatTimeDomainData(v);return Math.max(...v.map(Math.abs))};true`);
  for(let i=0;i<3;i++){
    await press('h');
    if(i>0){await press('d');await press('e')}
    await press('v');assert.equal(await ev('schoolHall.form'),i);
    assert.equal(await ev('schoolArts.enabled(db.inner,1)'),true);
    await press('e');assert.equal(await ev('schoolArts.enabled(db.inner,1)'),false);
    await press('e');await press('k');await press('k');
    await press('m');await press('d');
    assert(await ev("ov.textContent.includes(schoolArtBook[db.inner].super)"));
    await ev('journalUI.tick(.06);true');await press('m');
    await ev(`travel('street',0,true);nextSpawn=nextCar=Infinity;vehicle=null;
      player.qi=200;player.x=525;player.y=421;player.dir=1;foes=[];fade=0;
      for(const dx of [74,182,285])Object.assign(spawn('paper',525+dx,421),{stun:8,hp:470,max:470});
      draw();true`);
    await pair('k');await step(1);
    assert.deepEqual(await ev('[player.a?.ultimate,player.a.style,player.qi]'),[true,i,0]);
    await step([41,45,45][i]);
    await wait(35);
    const peak=await ev('artPeak()');
    assert(peak>.00001 && Number.isFinite(peak),'no audio '+i);
    await snap('arts-street-'+i);
    await step(120);
    assert.deepEqual(await ev('foes.map(f=>470-f.hp)'),[[86,64,64],[47,59,0],[58,58,58]][i]);
    assert.equal(await ev('schoolArts.focused()'),false);
  }
  console.log('Six school previews, live keyboard combat, original-form toggles, save migration and audio passed');
},{viewport:{width:1152,height:648}});
