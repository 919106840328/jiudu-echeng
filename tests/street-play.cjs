'use strict';
// Adventure-only checks. The keypad, enemies, traffic, and collision/render loop
// are the shipped ones. Stage actor positions for repeatable close-ups.
require('./browser-core.cjs')(async ({page,assert,ev,press,freezeFrame,snap})=>{
  const networks=[];
  page.on('request',req=>{if(/^https?:/.test(req.url()))networks.push(req.url())});
  const waitFrames=n=>ev('advanceTicks('+n+');draw();true');
  const hold=async (k,n)=>{await page.keyboard.down(k);await waitFrames(n);await page.keyboard.up(k)};
  const swing=async (dir,k='k')=>{await page.keyboard.down(dir);await press(k);await page.keyboard.up(dir)};
  const check=async expr=>assert.ok(await ev('!!('+expr+')'),expr);
  const sceneAt=async(where,setup='')=>{
    await ev("travel('"+where+"',0,true);nextSpawn=nextCar=Infinity;advanceTicks(26);"+setup+";draw();true");
  };
  await page.setViewportSize({width:1152,height:648});
  await press('e');await press('e');await press('Escape');
  await freezeFrame();await check("mode==='play'&&zone==='street'");
  await waitFrames(40);await snap('street-arrival');
  await waitFrames(160);
  await check("foes.length===3&&foes.some(f=>f.weapon71?.kind==='bench')");
  await snap('street-scuffle');
  const contact=async(kind)=>check("streetStall.state.events.some(e=>e.kind==='"+kind+"')");
  await sceneAt('street',"player.dir=-1");
  await press('l');await waitFrames(32);
  await check("streetStall.state.carry.kind==='chair'");await snap('street-chair');
  await press('Space');await waitFrames(17);await check("!streetStall.state.carry");
  for (const school of [0,1,2]) {
    await ev("db.schools["+school+"]=true;db.inner="+school+";true");
    const near=(dir,y)=>sceneAt('street',`player.y=${y};player.dir=${dir};
      Object.assign(spawn('stick',player.x+55*player.dir,player.y),{hp:180,max:180,cd:5})`);
    await near(-1,382);
    await press('l');await waitFrames(13);await check("!!grappleState.grip");
    await swing('a');await waitFrames(40);await contact('table');
    if(!school)await snap('street-table');
    await near(1,403);
    await press('l');await waitFrames(13);
    await page.keyboard.down('w');await press('k');await waitFrames(7);
    await press('j');await waitFrames(94);await page.keyboard.up('w');
    await contact('break');await check("zone==='street'");
    for (const d of [1,-1]) {
      await near(d,d===1?390:474);
      await press('l');await waitFrames(13);
      await ev(`arrive(0,player.y,${-d});Object.assign(vehicle,{t:0,x:player.x+player.dir*267});true`);
      await waitFrames(38);await check("vehicle.brake==='wait'");
      const towards=d===1?'d':'a';
      await page.keyboard.down(towards);await press('k');
      if(d<0)await waitFrames(10);
      await press('j');await waitFrames(34);
      if(!school&&d===1)await snap('street-taxi');
      await waitFrames(12);await page.keyboard.up(towards);
      await contact('cab');await contact('catch');await check('chain===2&&vehicle.damage71===1');
    }
  }
  await sceneAt('street','Object.assign(player,{x:668,y:417,dir:1})');
  await press('l');await waitFrames(31);await check("streetStall.state.carry.kind==='bench'");
  await ev("player.y=390;arrive(0,390,-1);Object.assign(vehicle,{t:0,x:player.x+267});true");
  await waitFrames(38);await press('j');await waitFrames(39);
  await check("vehicle.driver71==='running'");
  await press('j');await waitFrames(140);await check("vehicle.driver71==='safe'&&vehicle.phase71==='burn'");
  await snap('street-evacuate');
  await hold('w',25);await waitFrames(150);
  await check("vehicle.phase71==='wreck'&&player.hp===maxHp()");
  console.log('Stall: natural bench grab, furniture, table impact, wall, both taxi directions, evacuation OK');
  // Use three entry-level schools, never grant a stage or equipment bonus.
  for(const school of [0,1,2]){
    await ev("db.schools["+school+"]=true;db.inner="+school+";true");
    await sceneAt('alley',`Object.assign(player,{x:streetRack.x-59,y:369,dir:1});
      Object.assign(spawn('paper',player.x+58,player.y),{hp:110,max:110,cd:5})`);
    await press('l');await waitFrames(13);await check("!!grappleState.grip");
    await hold('w',5);await swing('w');await waitFrames(37);
    await check('streetScenery.state.snag===foes[0]&&foes[0].embed');
    await check("document.getElementById('hint').textContent.includes('断绳')");
    if(!school)await snap('street-laundry');
    await press('j');await waitFrames(36);await check('streetScenery.state.cut&&!foes[0].embed');
    await sceneAt('wharf',"Object.assign(player,{x:boxes[0].x-57,y:boxes[0].y,dir:1});cam=0");
    await press('l');await waitFrames(13);await check("player.cargo===boxes[0]");
    await hold('s',8);if(!school)await snap('street-cargo');
    await press('k');await waitFrames(42);await check("boxes[0].broken&&!player.cargo");
    await check("db.master[db.inner]===0");
  }
  await sceneAt('alley','nextSpawn=live');await waitFrames(2);
  await check("!!streetBattle.leader()");
  await ev(`foes=[streetBattle.leader()];Object.assign(player,{x:416,y:365,dir:1});
   Object.assign(foes[0],{x:471,y:365,dir:-1,cd:5});true`);
  await press('l');await waitFrames(16);await check('!grappleState.grip');
  await press('k');await waitFrames(18);await check('streetBattle.open(foes[0])');await snap('street-teacher');
  await press('l');await waitFrames(12);await check('grappleState.grip?.f===foes[0]');
  await swing('w');await waitFrames(38);await press('j');await waitFrames(36);
  await check('foes[0].crater.broken');
  await sceneAt('pier','nextCar=live;player.y=324');await waitFrames(400);
  await check("vehicle.stop.phase==='doors'");await snap('street-bus');
  await press('m');
  const stamp=await ev('vehicle.stop.time');await waitFrames(42);
  assert.equal(await ev('vehicle.stop.time'),stamp);await press('k');
  await waitFrames(175);await check('vehicle.stop.alighted===3&&foes.filter(f=>f.fromBus).length===1');
  await waitFrames(200);await check('!vehicle');
  await sceneAt('market',`player.y=333;player.dir=1;
    Object.assign(spawn('paper',player.x+48,333),{cd:5});arrive(2,390,-1);vehicle.t=0;vehicle.x=player.x+300`);
  await press('l');await waitFrames(25);await check('vehicle.warning&&!vehicle.warning.pulse&&grappleState.grip');
  await check("document.getElementById('hint').textContent.includes('松手')");
  await snap('street-patrol');await press('Space');await waitFrames(30);await check('!grappleState.grip&&player.hp===maxHp()');
  await sceneAt('foodlane','nextCar=live');await waitFrames(113);await check('vehicle.type===3');
  await sceneAt('street',"db.menus=['noodle'];player.y=377;orderFood(1)");
  const paid=await ev('db.coins'),meal=await ev('db.food[1]');
  await waitFrames(567);await check('!!parcel');await press('Space');await waitFrames(22);
  await snap('street-parcel');await waitFrames(36);
  assert.deepEqual(await ev('[db.food[1],db.coins,db.delivered,db.order]'),[meal+1,paid+2,1,null]);
  assert.deepEqual(networks,[]);
  console.log('Three schools, laundry, wharf, elite, bus, pause, patrol, rider and paid air catch OK');
}).catch(err=>{console.error(err);process.exitCode=1;});
