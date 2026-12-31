// Adventure actors and controls, including the real street spawn and tower
// transition. Only distances, initiative and the chosen school are fixtures.
if(typeof require==='function'){
  const read=require('node:fs').readFileSync,assert=require('node:assert/strict');
  for(const [name,w,h] of [['portrait',1086,1448],['ironFace',1254,1254],['ironTrainer',1448,1086],
    ['ironReact',1774,887],['craneArt',1672,941],['craneBoss',1774,887]]){
    const bytes=read(require('node:path').join(__dirname,'../art',name+'.png'));
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[w,h],name+' atlas');
  }
  process.argv[2]='street-battle.cjs';
  require('./sim.cjs');
}else (()=>{
  for(const name of ['portrait','ironFace','ironTrainer','ironReact','craneArt','craneBoss']){
    images[name]={width:1254,height:1254};
  }
  function frames(n){for(let j=0;j<n;j++){sim(1/60);draw()}}
  function press(k){adventureGrip.direction(k,true);down[k]=true;key(k)}
  function release(k){adventureGrip.direction(k,false);down[k]=false;if(k==='KeyL')tickQiHold(player,0)}
  function tap(k){k='Key'+k;press(k);release(k)}
  function teacher(){
    reset('alley');sim(2.1);
    const f=streetBattle.leader();
    assert(f && f.rank==='elite' && !f.boss);
    assert.equal(foes.filter(g=>g.rank==='elite').length,1);
    assert(foes.some(g=>g!==f && !g.boss));
    draw();foes=[f];nextSpawn=Infinity;
    Object.assign(player,{x:452,y:390,dir:1,qi:80});
    Object.assign(f,{x:506,y:390,cd:5,dir:-1});
    return f;
  }
  function boss(skip=true){
    reset('tower');still();phase='test';tSpawn=2;nextSpawn=0;summon();
    const f=foes[0];assert.equal(f.kind,'crane');assert.equal(streetBattle.leader(),f);
    if(skip)tap('E');
    Object.assign(player,{x:380,y:390,dir:1});
    Object.assign(f,{x:575,y:390,cd:0,dir:-1});
    return f;
  }
  // The daily plate remains available without a combat target. Currency and
  // small XP awards cannot revive the old scrolling payout strip.
  reset();still();draw();assert(!streetBattle.leader());
  settle('small',2,1);assert.equal(statement,null);
  settle('up',0,expGoal());assert.equal(statement.level,db.level);draw();
  const levelTime=statement.at;
  sim(.3);settle('small',2,1);assert.equal(statement.at,levelTime);
  for(const zoneId of ['street','alley','tower','foodlane']){
    reset(zoneId);still();db.guidance=true;
    player.x=28;draw();player.x=scene.width-28;draw();
  }

  let f=teacher();
  tap('L');frames(18);assert(!grappleState.grip);
  const other=freshF('paper',64,100);
  tap('L');frames(10);assert.equal(grappleState.grip?.f,other,'a closed guard cannot shield a soldier');
  f=teacher();tap('K');frames(16);assert(streetBattle.open(f));
  freshF('paper',37,100);
  tap('L');frames(15);assert.equal(grappleState.grip?.f,f);assert(!streetBattle.open(f));
  foes=[f];tap('J');frames(20);press('KeyW');tap('K');release('KeyW');frames(43);
  assert(f.embed);press('KeyW');frames(12);release('KeyW');tap('J');frames(38);
  assert(!f.embed&&f.crater?.broken);

  // A repeated frontal punch is stopped. The counter's line is locked and
  // moving out of the lane opens a catch instead of paying a phantom hit.
  f=teacher();tap('J');frames(12);const hp=f.hp,qi=player.qi,start=live;
  tap('J');frames(12);assert(player.a?.blocked&&f.reply);
  assert.equal(f.hp,hp);assert.equal(chain,1);
  assert(Math.abs(player.qi-qi-(live-start)*blueRegen())<.01);
  // Two committed jabs now draw the low double sweep instead of the generic ram.
  frames(17);assert.equal(f.a?.id,'wheel');assert.equal(f.a.answer10,'fist');
  const answer=f.a,row=answer.row;press('KeyS');frames(35);release('KeyS');
  assert.equal(answer.row,row);frames(14);
  assert(streetBattle.open(f));assert.equal(player.hp,maxHp());

  for(const [i,id] of ['anvil','ram','wheel'].entries()){
    f=teacher();f.turn3=i;f.cd=0;frames(2);assert.equal(f.a.id,id);
    const locked=f.a.row;player.y=478;frames(27);assert.equal(f.a.row,locked);
    if(id==='wheel'){frames(21);assert.equal(f.a.beat,1);frames(40)}else frames(61);
    assert.equal(player.hp,maxHp());assert(streetBattle.open(f));
    frames(94);assert(!streetBattle.open(f));
  }
  for(const points of [0,5,6,23,24]){
    f=teacher();db.schools[0]=true;db.inner=0;db.master[0]=points;
    tap('D');press('KeyD');tap('J');release('KeyD');frames(11);
    assert.equal(f.openDuration,points>=6?2.1:1.5);
    tap('L');frames(15);assert.equal(grappleState.grip?.f,f);
  }
  f=teacher();f.cd=0;frames(1);
  while(f.a.wind-f.a.t>.12)frames(1);
  assert(imminentHit(player,f));press('KeyL');press('Space');release('Space');release('KeyL');frames(31);
  assert.equal(db.precise,1);assert.equal(player.hp,maxHp());assert(streetBattle.open(f));
  f=teacher();db.pages=3;plotAction('cutter');draw();
  assert.equal(streetBattle.leader().kind,'cutter');
  assert(foes.includes(f));travel('qin');travel('alley');draw();
  assert.equal(foes.filter(g=>g.rank==='elite').length,1);

  // The illustrated entrance owns the clock. A skipped entrance consumes
  // the key without firing an attack or changing the protagonist's position.
  f=boss(false);const time=live,cd=f.cd;frames(95);
  assert.equal(live,time);assert.equal(f.cd,cd);
  tap('J');frames(2);assert(live>time);assert(!player.a);
  f=boss(false);const at=live;frames(300);assert.equal(live,at);
  frames(6);assert(live>at);assert(!grappleState.grip);
  f=boss(false);travel('street');frames(4);assert(live>0);
  for(const [i,id] of ['fan','skim','dive','palm','ring','rain'].entries()){
    f=boss();f.turn3=i;
    if(id==='rain')f.hp=Math.floor(f.max/2);
    if(id==='palm'||id==='ring')f.x=451;
    frames(2);const a=f.a;
    assert.equal(a.id || (a.fan?'fan':a.ring?'ring':'palm'),id);
    if(id==='rain'||id==='dive'){
      const lane=a.lane;player.y=467;frames(17);assert.equal(a.lane,lane);frames(77);
      assert.equal(player.hp,maxHp());assert.equal(f.z,0);
    }else{frames(94);assert(player.hp<maxHp())}
  }
  f=boss();f.x=player.x+56;f.cd=3;
  tap('L');frames(16);assert(!grappleState.grip&&!f.held);
  f=boss();frames(53);assert(effects.some(e=>e.type==='feather'));
  f.hp=0;kill(f);assert(!effects.some(e=>e.type==='feather'));
  assert(db.feather&&pending==='heaven');
  console.log('Street HUD, elite guard and recovery, tower entrance, six guardian moves and story awards OK');
})();
