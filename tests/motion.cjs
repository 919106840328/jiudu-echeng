// Run in the same simulation as the full adventure. No presentation patches.
(function cases(){
  function yardSetup(x=466,y=426,d=1){
    reset('street');still();boxes=[];chain=freeze=0;moves=[];
    db.inner=0;db.schools[0]=true;db.master[0]=24;
    Object.assign(player,{x,y,dir:d,qi:200});
    cam=camY=0;player.guard=0;return streetStall.state;
  }
  function press(k){adventureGrip.direction(k,true);down[k]=true;key(k)}
  function release(k){adventureGrip.direction(k,false);down[k]=false;if(k==='KeyL')tickQiHold(player,0)}
  function tap(k){k=k.length===1?'Key'+k:k;press(k);release(k)}
  function frames(n){sim(n/60)}
  const rig=furniture71.furnish10;
  const near=(a,b)=>assert(Math.abs(a-b)<1e-5,'position jump '+a+' vs '+b);
  const events=(s,k)=>s.events.filter(e=>e.kind===k).length;
  const sites=[[466,426,1,'chair',30],[590,404,-1,'chair',30],
    [300,382,1,'table',41],[435,404,-1,'table',41],
    [667,417,1,'bench',33],[785,417,-1,'bench',33]];
  for(const [x,y,d,kind,at] of sites){
    const s=yardSetup(x,y,d);
    const o=s.props.find(o=>o.kind===kind);
    tap('L');assert.strictEqual(s.carry,o);tap('K'); // no intervening tick
    const a=player.a,initial=rig.path(player,{...a,t:a.wind},o);
    near(proj(x,y)+initial.center[0]*d*depth(y),proj(o.x,o.y));
    near(sightY(y)+initial.center[1]*depth(y),sightY(o.y)-({chair:33,table:30,bench:18})[kind]);
    for(let i=0;i<at;i++){
      frames(1);
      const act=player.a;
      if(act?.prop71==='lift'){
        assert.strictEqual(rig.path(player,act,o).visible,!!act.sent);
        assert.equal(events(s,'lift'),+!!act.sent);
      }
      if(i<at-1)assert.strictEqual(s.thrown.length,0);
    }
    assert.equal(s.thrown.length,1);assert(!s.carry&&!s.props.includes(o));
    const b=s.thrown[0],r=rig.path(player,{...b.a,t:b.a.wind},o);
    assert.strictEqual(o,b.a.o);assert(!r.visible);
    near(proj(b.x,b.y),proj(x,y)+r.center[0]*d*r.scale);
    near(b.z,-r.center[1]*r.scale);near(b.angle,d*r.angle);
    frames(1);assert((b.x-x)*d>0);
    frames(45);assert.equal(events(s,'throw'),1);assert(!player.a);
  }
  let s=yardSetup();
  press('KeyW');press('KeyA');frames(12);release('KeyW');release('KeyA');
  tap('L');assert.equal(s.carry?.kind,'table');tap('Space');frames(49);
  assert(!s.carry&&!s.tableAway);assert.equal(events(s,'put'),1);
  tap('L');assert.equal(s.carry?.kind,'table');
  for(const [gap,lane] of [[52,0],[grappleState.reach+3,31]]){
    s=yardSetup();const foe=freshF('paper',gap);foe.y+=lane;
    tap('L');frames(9);assert.strictEqual(adventureGrip.grip?.f,foe);assert(!s.carry);
  }
  s=yardSetup();const o=s.props[1];tap('L');tap('K');frames(3);
  hurtP(10,player.x+40,false,1);frames(42);
  assert.equal(events(s,'put')+events(s,'throw')+events(s,'lift'),0);
  assert(!s.carry&&!moves.length);assert.strictEqual(s.props.filter(p=>p===o).length,1);
  assert.equal(o.x,528);assert.equal(o.y,399);
  for(const enemyFirst of [false,true]){
    s=yardSetup();
    const seat=s.props[1],enemy=freshF('paper',95);
    enemy.y=399;enemy.tactic71={kind:'lift',t:.28,o:seat};
    press('KeyL');if(enemyFirst)frames(1);release('KeyL');frames(15);
    assert.strictEqual(enemy.weapon71===seat,enemyFirst);
    assert.strictEqual(s.carry===seat,!enemyFirst);
    assert(!s.props.includes(seat));
  }
  for(const key of ['J','K']){
    s=yardSetup();tap('L');tap(key);const f=freshF('paper',64);
    frames(27);assert.equal(f.hp,1000);frames(17);
    assert(f.hp<1000);frames(50);
    assert.equal(events(s,key==='K'?'thrownHit':'swingHit'),1);
  }
  s=yardSetup();press('KeyL');frames(16);release('KeyL');frames(20);assert(!s.carry);
  s=yardSetup(466,476,1);tap('L');frames(15);assert(!s.carry);
  console.log('furnish OK - 6 release paths, same-frame J/K, table put/re-lift, priority, interruption, seat contest, damage, hold L, lane');
}
)();
(function test(){
  for(const name of ['portrait','ironFace','ironTrainer','ironReact'])images[name]={width:1254,height:1254};
  function press(k){adventureGrip.direction(k,true);down[k]=true;key(k)}
  function release(k){adventureGrip.direction(k,false);down[k]=false;if(k==='KeyL')tickQiHold(player,0)}
  function tap(k){k=k.length===1?'Key'+k:k;press(k);release(k)}
  function rush(){const k=player.dir>0?'KeyD':'KeyA';tap(k);press(k);tap('J');release(k)}
  function frames(n){sim(n/60)}
  function waitFor(fn,limit=100){
    for(let n=0;n<limit;n++){if(fn())return;frames(1)}
    assert.ok(fn(),'Timed out '+fn.toString());
  }
  function room(dx=54,dir=1,form=0,cd=.62){
    reset('alley');still();streetBattle.leave();
    db.inner=form;db.schools[form]=true;db.master[form]=24;
    Object.assign(player,{x:626,y:399,dir,qi:200});
    const f=spawn('stick',player.x+dx*dir,player.y);
    streetBattle.enlist(f);f.cd=cd;
    assert.equal(f.rank,'elite');assert.equal(native94.enemy(),false);
    return f;
  }
  const start=()=>{
    tap('J');frames(12);tap('J');
  };
  function expect(f,answer,n=160){
    waitFor(()=>f.a?.answer10===answer,n);
    const a=f.a;
    assert.ok(a.form3);
    assert.equal(f.master10.casts,1);
    assert.ok(!streetBattle.open(f));
    assert.notEqual(a.move,streetBattle.strokes3[a.id]);
    assert.ok(streetBattle.rankNote(f).includes('·'));
    draw();return a;
  }
  function evade(f){
    const a=f.a,row=a.row,d=a.dir,x=a.to;
    press('KeyS');frames(21);release('KeyS');
    assert.equal(a.row,row);assert.equal(a.dir,d);assert.equal(a.to,x);
    assert.ok(player.y-row>40);
    waitFor(()=>streetBattle.open(f));
    assert.equal(player.hp,maxHp());
    assert.equal(f.openDuration,1.5);
    press('KeyW');frames(21);release('KeyW');
    waitFor(()=>player.z===0);tap('L');frames(10);
    assert.equal(adventureGrip.grip?.f,f);
    assert.ok(!streetBattle.open(f));
  }
  let f=room(54,1,0,7);tap('L');frames(23);
  assert.equal(f.master10.count,1);frames(95);
  assert.equal(f.master10.last,'');tap('L');frames(20);
  assert.equal(f.master10.count,1);assert.equal(f.master10.casts,0);
  // Two whiffs also bait the response. The locked direction and lane
  // stay fixed while the player steps clear and moves back to catch.
  f=room(98);start();let a=expect(f,'fist');
  assert.equal(f.hp,f.max);assert.equal(a.move.second,0);
  tap('Space');waitFor(()=>streetBattle.open(f));assert.equal(player.hp,maxHp());
  assert.equal(a.beat,0);assert.equal(streetBattle.strokes3.wheel.second,.56);
  // A solid K still breaks the committed low sweep.
  f=room(54);start();expect(f,'fist');tap('K');frames(13);
  assert.ok(streetBattle.open(f));assert.equal(f.a,null);assert.ok(f.hp<f.max);
  tap('L');frames(14);assert.equal(adventureGrip.grip?.f,f);
  console.log('PASS 记忆时限、两记空拳诱扫、跳避、K 打断接 L。');
  for(const dir of [1,-1]){
    f=room(54,dir);start();expect(f,'fist');evade(f);
    f=room(54,dir);tap('L');frames(16);tap('L');a=expect(f,'grab');
    assert.equal(a.move.second,.56);evade(f);assert.equal(a.beat,1);
    f=room(54,dir);tap('Space');frames(1);waitFor(()=>!player.z);
    assert.equal(f.master10.casts,0);
    tap('Space');a=expect(f,'jump');
    assert.equal(a.id,'anvil');assert.ok(player.z>15);evade(f);
    f=room(54,dir,2);start();a=expect(f,'fist');
    waitFor(()=>a.t>=a.wind-.119);
    assert.ok(imminentHit(player,f));press('KeyL');tap('Space');release('KeyL');
    frames(30);assert.equal(db.precise,1);assert.ok(streetBattle.open(f));
    assert.equal(player.hp,maxHp());
    for(const form of [0,1,2]){
      f=room(160,dir,form);rush();frames(36);
      const initial=f.opening;
      rush();frames(20);
      if(!form){assert.equal(f.openDuration,2.1);assert.equal(f.opening,initial)}
      a=expect(f,'rush');assert.equal(a.id,'ram');
      frames(9);const hp=f.hp;assert.ok(a.t>=.115);
      rush();frames(15);
      assert.equal(f.master10.blocks,1);assert.equal(f.hp,hp);assert.ok(player.a.blocked);
      assert.equal(f.a,a);
      waitFor(()=>f.a!==a);assert.ok(a.connected);assert.ok(player.hp<maxHp());
    }
  }
  console.log('PASS 双朝向、换线诱骗后 L 反擒、双扫两拍、连续跳、回澜借风、三心法冲拳正面架挡。');
  f=room(172);
  for(let i=0;i<210;i++){if(i%35===0)rush();frames(1)}
  assert.equal(f.master10.blocks,1);assert.equal(f.hp,f.max-5*22);
  assert.equal(streetBattle.strokes3.ram.wind,.64);
  assert.equal(streetBattle.strokes3.anvil.wind,.76);
  f=room(54);tap('Space');frames(1);waitFor(()=>!player.z);tap('Space');
  a=expect(f,'jump');waitFor(()=>player.hp<maxHp());assert.ok(player.z>0);
  const once=player.hp;frames(12);assert.equal(player.hp,once);
  f=room();frames(1);assert.equal(f.master10.casts,0);assert.equal(f.master10.count,0);
  f=room(232);tap('Space');frames(56);tap('Space');
  a=expect(f,'jump');assert.equal(a.row,399);assert.equal(f.hp,f.max);
  f=room(232);press('KeyD');frames(31);release('KeyD');
  tap('J');frames(11);tap('J');frames(11);tap('J');
  expect(f,'fist');assert.equal(f.master10.lastCast,'fist');
  f=room(54);tap('J');frames(12);tap('K');frames(15);
  assert.equal(f.master10.last,'');assert.equal(f.master10.plan,'');
  assert.ok(streetBattle.open(f));
  console.log('PASS 开场间距 232、首招等待 0.62 秒、改用腿招消除连拳记忆。');
  console.log('PASS 连续冲肩可恢复架势、封空只结算一次、招式表完整、重新开场无残留。');
}
)();
