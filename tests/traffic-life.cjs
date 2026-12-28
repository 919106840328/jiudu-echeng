// node tests/sim.cjs traffic-life.cjs
// Exercise the real adventure clock and item economy; no browser, production save or fixture rewards.
{
  reset('pier');still();nextCar=live;player.y=324;sim(.2);
  const busRide=vehicle,stop=busRide.stop;
  assert.equal(busRide.type,1);assert.ok(stop.waiting);
  sim(6.4);draw();
  assert.ok(stop.door===1&&busRide.speed===0&&stop.phase==='doors');
  const at=stop.time;
  mode='menu';sim(.3);assert.equal(stop.time,at);mode='play';
  sim(2.9);draw();assert.equal(stop.boarded,3);assert.equal(stop.alighted,3);
  assert.equal(foes.filter(f=>f.fromBus&&f.kind==='stick').length,1);
  assert.ok(foes[0].hp===foes[0].max&&foes[0].streetTier===db.challenge);
  assert.equal(db.streetKills,0);
  sim(1.3);assert.ok(stop.phase==='depart'&&!stop.door&&busRide.x<451);
  sim(2);assert.equal(vehicle,null);
  arrive(1,390,-1);assert.ok(!vehicle.stop.first);
  travel('street');assert.ok(!vehicle);
  console.log('Pier first vehicle, boarding, delayed fighter, departure, pause and exit OK');
}
{
  reset('pier');still();player.x=301;player.y=458;
  arrive(1,390,-1);strike('KeyK');sim(.12);
  assert.ok(!vehicle.stop.waiting);assert.equal(foes.length,1);assert.equal(foes[0].kind,'paper');
  reset('pier');still();player.x=451;player.y=340;
  arrive(1,390,-1);sim(6.5);down.KeyS=true;sim(.24);down.KeyS=false;
  assert.equal(player.y,355);assert.equal(player.hp,maxHp());
  const hidden=freshF('paper',44);hidden.cd=0;hidden.a={wind:.01,t:0,dur:.32};
  sim(.16);assert.ok(trafficLife.covered(hidden)&&!hidden.a);assert.equal(player.hp,maxHp());
  reset('street');still();player.y=330;arrive(1,390,-1);vehicle.t=0;
  const f=freshF('paper',60);f.y=459;vehicle.x=f.x+365;sim(.03);
  assert.ok(f.busYield);
  for(const field of ['a','held','flight','embed','boss','weapon71','tactic71','cargo']){
    f[field]=true;assert.ok(!trafficLife.free(f));f[field]=null;
  }
  f.rank='elite';assert.ok(!trafficLife.free(f));f.rank=null;
  vehicle.x=150;sim(.05);assert.equal(f.busYield,false);
  console.log('Station provocation, solid doors, invisible attack guard and yield exclusions OK');
}
{
  reset('market');still();nextCar=live;player.y=330;sim(.25);assert.equal(vehicle.type,2);
  const idle=vehicle;sim(5);assert.ok(!idle.warning&&!vehicle&&player.hp===maxHp());
  for(const action of ['hold','release','hit']){
    reset('market');still();player.y=333;
    const f=freshF('paper',48);arrive(2,390,-1);
    const v=vehicle;v.t=0;v.x=player.x+300;
    if(action==='hit')f.cd=0;
    else strike('KeyL');
    sim(.42);assert.ok(v.warning&&!v.warning.pulse);draw();
    if(action==='release')strike('Space');
    sim(.48);assert.ok(!grappleState.grip);
    assert.ok(abs(v.warning.pulse-v.warning.start-.8)<.001);
    if(action==='hold')assert.ok(f.hp===998&&player.hp===maxHp()-8&&live<f.patrolSafe);
    if(action==='release')assert.ok(f.hp===1000&&player.hp===maxHp());
    if(action==='hit')assert.ok(f.hp===992&&player.hp===maxHp()-9&&player.guard>.9);
    sim(2);assert.equal(v.patrol.pulses,1);assert.equal(db.streetKills,0);
  }
  // Only free opponents at the edge should take the patrol's retreat branch.
  reset('market');still();player.y=332;arrive(2,390,-1);
  vehicle.t=0;vehicle.x=player.x+300;
  const bystander=freshF('paper',130),edgeX=bystander.x;
  vehicle.warning={x:player.x+45,y:390,start:live,from:vehicle.x,pulse:0};
  trafficLife.stepEnemy(bystander,player,1/60);
  assert.ok(bystander.x>edgeX&&bystander.walking);
  const fields={weapon71:{},tactic71:{},cargo:{},rank:'elite',boss:true,held:true,a:{kind:'jab'}};
  for(const [k,value] of Object.entries(fields)){
    const actorAtEdge=freshF('paper',120);actorAtEdge[k]=value;
    assert.equal(trafficLife.free(actorAtEdge),false,k);
  }
  reset('market');still();player.y=333;
  const fragile=freshF('paper',48);arrive(2,390,-1);
  vehicle.t=0;vehicle.x=player.x+300;
  strike('KeyL');sim(.32);player.hp=fragile.hp=1;sim(.54);
  assert.ok(vehicle.patrol.pulses===1&&!grappleState.grip);
  assert.equal(player.hp,1);assert.equal(fragile.hp,1);assert.equal(db.streetKills,0);
  console.log('Quiet patrol, grab release, roles, retreat exclusions, last HP and no kill credit OK');
}
{
  reset('foodlane');still();nextCar=live;player.x=150;player.y=325;
  const wallet=db.coins;
  for(const [x,y] of [[985,432],[883,474],[744,403]])drops.push({x,y,rest:true,z:0,kind:'yuan',yuan:2});
  const meal={x:736,y:410,rest:true,z:0,kind:'food',food:1,n:1};
  drops.push(meal);sim(2.34);draw();
  const rider=vehicle;
  assert.equal(rider.type,3);assert.ok(rider.scoops>=1&&rider.y>428);
  sim(.64);assert.ok(rider.scoops===3&&rider.banked===6&&rider.tossed&&!meal.rest);
  assert.equal(db.coins,wallet+6);assert.equal(db.delivered,0);
  travel('noodle');assert.equal(db.coins,wallet+6);assert.equal(db.food[1],1);
  travel('foodlane');assert.ok(drops.includes(meal));gather();assert.equal(db.food[1],2);
  gather();assert.equal(db.food[1],2);
  reset('street');still();player.y=335;arrive(3,474,1);vehicle.t=0;
  drops.push({x:244,y:410,rest:true,z:0,kind:'yuan',yuan:3});
  sim(.78);assert.equal(vehicle.scoops,1);assert.equal(db.coins,wallet+3);
  console.log('Both rider directions, real pickups, combo snack return and transfer without duplicates OK');
}
{
  reset('street');still();db.menus=['noodle'];player.y=377;
  orderFood(1);sim(6.74);
  assert.ok(courier.service&&!courier.rang&&courier.t<0);draw();
  sim(1.96);assert.ok(courier.rang&&!parcel);
  const f=freshF('paper',56);f.stun=8;
  sim(.57);draw();assert.ok(courier.route==='detour'&&courier.y>455&&!parcel);
  sim(.81);assert.ok(!db.order&&db.delivered===1&&db.food[1]===2&&db.coins===40);
  assert.ok(!flag('riderBag')&&player.hp===maxHp()&&f.hp===1000);
  reset('street');still();db.menus=['soup'];orderFood(5);sim(9.49);
  assert.ok(parcel&&courier.route==='direct');draw();
  strike('Space');sim(.56);assert.equal(db.delivered,1);
  assert.ok(db.coins===32&&db.food[5]===1&&flag('freshSoup'));
  sim(2);assert.ok(!parcel&&!courier);
  reset('foodlane');still();db.menus=['soup'];orderFood(3);sim(9.48);
  assert.ok(parcel&&courier);write();read();travel('qin',0,true);sim(.82);
  assert.ok(db.delivered===1&&!db.order&&!parcel&&db.coins===32&&db.food[3]===1);
  write();read();travel('street',0,true);sim(1);assert.equal(db.delivered,1);
  reset('alley');still();db.menus=['noodle'];orderFood(0);
  startDojo();const due=db.order.remain;sim(2);assert.equal(db.order.remain,due);assert.ok(!courier&&!vehicle);
  stopDojo(true);
  console.log('Paid delivery, detour immunity, aerial bonus, save / reload, zone fallback and practice isolation OK');
}
