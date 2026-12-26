// The full-encounter bot chooses only WASD, J, K and L+K every 100 ms.
// No HP adjustment, damage override, move injection or forced victory.
const assert=require('node:assert/strict'),eq=assert.equal;
async function battleTests(make){
  const h=make(41);await h.reset();
  const {start,travel,run,s,player:p,db,foes,lab,hud,play,fight,ledger,bookmark,tap,hold,press,release,frames,wait,get}=h;
  const pair=(x,y)=>{press(x);tap(y);release(x)};
  const face=()=>[p().x,p().y,p().hp,p().qi,run('live'),...foes().flatMap(f=>[f.x,f.y,f.hp])];
  const fresh=place=>{start();if(place!=='street')travel(place)};
  const silent=()=>{eq(foes().length,0);assert(!s.fighting)};
  const finishText=()=>{if(s.layer==='talk'&&s.dialog.shown<s.dialog.line.text.length)tap('e')};
  const interact=()=>{tap('e');finishText();tap('e')};
  function near(id){
    const n=s.nodes.find(n=>n.id===id);assert(n,id);
    p().x=n.x;p().y=Math.max(n.y,run('scene.min'));play.refresh(true);eq(s.near,n);
  }
  function combat(condition=()=>!s.fighting,limit=700){
    let n=0;
    while(!condition()&&s.layer==='world'&&n++<limit){
      const a=p(),dist=f=>Math.abs(f.x-a.x)+Math.abs(f.y-a.y)*2;
      const victims=foes().filter(v=>!v.dying&&!v.gone).sort((x,y)=>dist(x)-dist(y));
      const f=victims[0],moving=[];
      if(s.place==='wharf')assert(victims.length<=4);
      if(f){
        const x=f.x-a.x,y=f.y-a.y;
        if(Math.abs(x)>62||x*a.dir<0)moving.push(x>0?'d':'a');
        if(Math.abs(y)>14)moving.push(y>0?'s':'w');
        moving.forEach(press);
        if(!a.a&&a.stun<=0){
          if(Math.abs(x)<103&&Math.abs(y)<43&&a.qi>=100)pair('l','k');
          else if(Math.abs(x)<83&&Math.abs(y)<25)tap(f.boss?'k':'j');
        }
      }
      frames(6,n%6===0);
      moving.forEach(release);
    }
    assert(condition(),'not finished '+s.place+' '+s.layer+' '+n);
    assert(p().hp>0);eq(db().coins,46+db().lifetime.in-db().lifetime.out);
    assert(bookmark.valid(bookmark.make()));
    return n/10;
  }
  if(process.argv.includes('--campaign')){
    await require('./campaign.cjs')(h,{near,combat,interact});return;
  }
  if(process.argv.includes('--endurance')){
    fresh('wharf');wait(()=>!!s.fighting);
    const begun=run('live');
    let peak=0,agents=0;
    const seconds=combat(()=>{
      peak=Math.max(peak,run('drops.length'));
      agents=Math.max(agents,foes().filter(f=>!f.dying&&!f.gone).length);
      return run('live')-begun>=600;
    },9000);
    const stats=run('({hero:db.lifetime.hero,level:db.level,wave:city.fighting.wave,drops:drops.length,coins:db.coins,remain:drops.reduce((n,d)=>n+(d.yuan||0),0),hp:player.hp,master:db.master.slice()})');
    console.log('Bridge endurance',seconds,'seconds incl. hit stops · max on street',peak,'drops',agents,'opponents',JSON.stringify(stats));
    assert(agents<=4);assert(peak<=36);assert(stats.hero>=80);assert(stats.wave>80);assert(stats.hp>0);
    assert(stats.master.every(n=>n<=42));assert(bookmark.valid(bookmark.make()));
    return;
  }
  // Quiet shops and commerce never auto-ambush the player.
  for(const key of ['street','market','soup','noodle','comic','video','qin','pier','tower']){
    fresh(key);frames(780);silent();
  }
  for(const key of ['noodle','video','soup','comic']){
    fresh(key);tap('j');tap('l');tap('Space');frames(8);silent();assert(!p().a&&!p().z&&!lab.grip);
  }
  // Keep the hero guarded only for this idle population check. No enemies
  // are killed, so the 15 and 30 s increases can be inspected separately.
  fresh('wharf');wait(()=>!!s.fighting);p().guard=90;
  frames(855,false);eq(foes().length,2);frames(90,false);eq(foes().length,3);
  frames(798,false);eq(foes().length,3);frames(105,false);eq(foes().length,4);
  frames(1350,false);eq(foes().length,4);eq(s.fighting.wave,2);
  fresh('street');near('qi');interact();finishText();tap('e');
  travel('noodle');near('zhou');tap('e');eq(s.job,2);travel('pier');p().x=795;frames(780);silent();
  near('yu');tap('e');p().x=795;wait(()=>!!s.fighting,30);
  console.log('OK · 2 → 3 → 4 bridge cap, no extra reinforcements and safe river delivery');
  // An endless fight must never lock access to either side of the river puzzle.
  fresh('wharf');wait(()=>!!s.fighting);frames(35);near('boat');play.paint();
  eq(get('nearAction').hidden,false);const atShip=face();
  tap('e');eq(s.layer,'talk');assert(run("flag('ship')"));frames(60);assert.deepEqual(face(),atShip);
  tap('k');eq(s.layer,'world');assert(s.fighting);
  hold('a',197);eq(s.place,'pier');silent();
  hold('a',80);hold('w',67);eq(s.place,'street');hold('a',145);eq(s.place,'qin');silent();
  near('strings');tap('e');tap('k');tap('e');tap('k');
  assert(ledger.learned(ledger.byName('mirror')));
  fresh('street');tap('j');frames(39);eq(foes().length,3);assert(s.fighting);
  tap('e');eq(s.layer,'talk');const frozen=face();frames(120);
  assert.deepEqual(face(),frozen);tap('k');eq(s.layer,'world');assert(!p().a);frames(3);
  press('l');frames(24);tap('m');const pausing=face();release('l');frames(250);assert.deepEqual(face(),pausing);
  eq(s.layer,'desk');tap('m');frames(9);assert(!lab.grip&&!lab.input&&!run('shots.length'));eq(db().coins,46);
  press('d');h.events.blur[0]();eq(s.layer,'desk');release('d');tap('m');assert(!run('down.KeyD'));
  fresh('street');pair('l','Space');frames(3);eq(p().a.kind,'dodge');silent();
  fresh('street');hold('l',16);frames(2);eq(p().a.kind,'beam');assert(p().qi>=45&&p().qi<49);silent();
  fresh('street');pair('l','j');frames(2);eq(p().a.kind,'forge');silent();
  fresh('street');p().qi=8;pair('l','k');frames(2);eq(p().a.kind,'kick');assert(p().qi>=8);silent();
  fresh('street');tap('j');frames(21);tap('l');frames(10);
  const caught=lab.grip.f;eq(caught.kind,'stick');eq(caught.rank,'regular');
  hold('w',35);
  for(let i=1;i<=3;i++){tap('j');frames(26);eq(lab.grip.count,i)}
  tap('j');eq(lab.grip.count,3);pair('w','k');frames(61);eq(caught.embed,'后景');
  eq(s.place,'street');eq(hud.run.pins,1);tap('j');frames(41);eq(hud.run.breaks,1);
  eq(s.place,'street');assert(!lab.grip);
  console.log('OK · combat/talk pause, blur, L timing, qi, grab, three impacts, rear wall, and J follow-through');
  // Drag near each lateral boundary. Holding the throw direction must not
  // silently walk the hero to a different street before the follow-up.
  for(const [dir,steps,wall,to] of [['a',107,'左墙','qin'],['d',84,'右墙','foodlane']]){
    fresh('street');hold(dir,steps);tap('j');frames(21);tap('l');frames(10);
    const target=lab.grip.f;press(dir);frames(20);tap('k');frames(65);
    eq(target.embed,wall);eq(s.place,'street');eq(s.throwDirection,dir.toUpperCase());
    release(dir);tap('j');frames(54);eq(hud.run.breaks,1);eq(s.place,'street');
    hold(dir,43);eq(s.place,to);
  }
  fresh('street');hold('a',16);tap('j');frames(22);tap('l');frames(10);hold('w',35);
  press('w');tap('k');frames(91);eq(s.throwDirection,'W');eq(s.place,'street');assert(get('nearAction').hidden);
  release('w');hold('w',32);eq(s.place,'alley');
  fresh('alley');frames(92);eq(hud.leader.rank,'elite');hold('d',22);tap('l');frames(16);
  assert(!lab.grip);assert(hud.hint.includes('架势未破'));
  fresh('alley');frames(92);hold('d',22);tap('k');frames(21);
  assert(run('openHoldsH(targetH())'));tap('l');frames(10);eq(lab.grip.f,hud.leader);
  hold('w',41);pair('w','k');frames(62);eq(hud.leader.embed,'后景');
  tap('j');frames(38);eq(hud.run.breaks,1);eq(hud.run.catches,1);
  fresh('alley');frames(94);hold('s',65);eq(s.place,'street');eq(s.won.length,0);silent();
  assert(!run('effects.length||shots.length||moves.length||lab.grip||battleH.leader||lab.input||lab.scars.length'));
  fresh('tower');near('seal');interact();assert(hud.intro);frames(15);
  const lock=face();hold('a',12);assert.deepEqual(face(),lock);tap('j');frames(3);assert(!hud.intro);
  assert(hud.leader.boss);eq(foes().length,3);
  p().x=hud.leader.x-56;p().y=hud.leader.y;p().dir=1;tap('l');frames(13);
  assert(!lab.grip);assert(hud.hint.includes('首领不可擒'));
  fresh('red');wait(()=>s.layer==='ask',2400,'must be able to lose');eq(p().hp,0);tap('k');tap('m');eq(s.layer,'ask');tap('e');
  eq(p().hp,p().max);assert(s.fighting);eq(foes().length,3);eq(s.layer,'world');
  wait(()=>s.layer==='ask',2400);tap('s');tap('e');frames(210);silent();eq(p().hp,p().max);
  console.log('OK · elite guard and opening, leaving mid-fight, boss entrance, ungrabbable boss, two real defeats and both recovery choices');
  let results=[];
  for(const k of ['pier','street','alley','wharf','tower','market','foodlane','red']){
    fresh(k);
    if(k==='tower'){near('seal');interact();tap('j')}
    else if(k==='pier')p().x=778;
    if(k==='market'||k==='street')tap('j');
    wait(()=>!!s.fighting,120);eq(s.fighting.kind,k==='tower'?'boss':k);
    const wharf=k==='wharf';
    const time=combat(wharf?()=>db().lifetime.hero>=7:undefined);
    results.push(k+' '+time+'s / '+p().hp+'HP / '+db().lifetime.hero+' down');
    assert(s.won.includes(k));assert(db().lifetime.study>0);
    if(wharf){
      assert(s.fighting.wave>=5);assert(ledger.learned(ledger.byName('gate')));
      assert(db().master[0]>=18);assert(db().inner!==-1);
      wait(()=>!p().a&&p().stun<=0,70);near('staff');tap('e');eq(s.layer,'talk');tap('k');
      assert(ledger.learned(ledger.byName('staff')));p().x=600;p().y=342;
      hold('w',56);eq(s.place,'foodlane');silent();continue;
    }
    silent();frames(90);
    if(k==='street'){
      const count=db().lifetime.hero;
      tap('j');frames(65);silent();eq(db().lifetime.hero,count);
      travel('market');travel('street');tap('j');frames(30);silent();
      frames(2490);tap('j');frames(4);assert(s.fighting);
    }
    if(k==='red'){
      frames(1980,false);silent();
      travel('street');travel('red');frames(96);assert(s.fighting);
      combat();
      travel('street');travel('red');frames(100);silent();frames(1700);assert(s.fighting);
    }
    if(k==='tower'){
      assert(ledger.present(4));near('photo');tap('e');tap('k');assert(ledger.learned(ledger.byName('sixRay')));
    }
    if(k==='foodlane'){
      near('lamp');interact();tap('k');near('lamp');interact();tap('k');
      assert(ledger.learned(ledger.byName('craneKick')));
    }
    if(k==='alley'){
      const stamp=db().stamps.filter(x=>x==='iron');eq(stamp.length,1);
      assert(s.nodes.some(n=>n.id==='duel'));
      travel('street');travel('alley');frames(1820);silent();
      near('print');interact();tap('k');assert(ledger.present(7));
      near('duel');interact();eq(s.fighting.kind,'duel');eq(foes().length,1);combat();
      eq(db().stamps.filter(x=>x==='iron').length,1);
    }
  }
  console.log('OK · full battles',results.join(', '));
  // Loot bounces in the district where it was earned, and is paid exactly once.
  fresh('street');run('spawnYuanbao(189,401,12,2)');frames(165);
  const sum=()=>run("drops.reduce((n,d)=>n+(d.yuan||0),0)");
  eq(sum(),12);eq(db().coins,46);
  hold('s',44);eq(s.place,'pier');eq(sum(),0);eq(db().coins,46);hold('w',54);eq(s.place,'street');eq(sum(),12);
  const drops=run('drops.slice()');
  for(const d of drops){p().x=d.x;p().y=d.y;frames(3);run('collectDrop') (d)}
  eq(sum(),0);eq(db().coins,58);eq(db().lifetime.in,12);
  // Densely stacked awards keep every yuan and every meal, and still need pickup.
  p().x=903;p().y=439;
  run("for(let i=0;i<48;i++){spawnYuanbao(180+i*2,411,7,2);spawnFoodDrop(297,395,i%6,2)}");
  frames(194);eq(run('drops.length'),24);eq(sum(),336);
  for(let i=0;i<6;i++)eq(run('drops.filter(d=>d.food==='+i+').reduce((n,d)=>n+d.n,0)'),16);
  eq(db().coins,58);assert(run('drops.some(d=>d.stack)'));
  for(const d of run('drops.slice()')){p().x=d.x;p().y=d.y;frames(3)}
  eq(run('drops.length'),0);eq(db().coins,394);
  const points=db().points;
  run("settle('试验',0,45,0,true)");eq(db().points,points+3);
  assert(ledger.order('stats',[3,0,0,0,0,0]).ok);eq(db().points,3);
  console.log('OK · district drop persistence, pickup once, XP, unlocked shop, rematch, cooldown, wharf and return');
}
module.exports=battleTests;
