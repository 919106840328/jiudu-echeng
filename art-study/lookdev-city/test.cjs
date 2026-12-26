// Run from the root: node art-study/lookdev-city/test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('./pack.cjs');
const make=require('./harness.cjs');
const eq=assert.equal,same=(x,y)=>assert.deepEqual(JSON.parse(JSON.stringify(x)),y);
async function test(){
  const h=make();
  const {run,s,tap,press,release,hold,frames,travel,start,play,fight,ledger,folio,player:p,db,lab,hud,
    wards,world,bookmark,get,accesses,storage,streetBook,tapes,menuFood}=h;
  await h.reset();
  require('./catalog.cjs')(h,true);
  const layer=name=>eq(s.layer,name);
  const page=name=>{layer('desk');eq(s.page.id,name)};
  const near=id=>{eq(s.near?.id,id);eq(get('nearAction').hidden,false)};
  const talk=()=>tap('e'),back=()=>tap('k'),tab=()=>tap('m');
  const pos=()=>[s.place,p().x,p().y];
  const walk=(k,n,to)=>{hold(k,n);eq(s.place,to)};
  const repeat=k=>h.send(k,'keydown',true);
  const complete=()=>{layer('talk');if(s.dialog.shown<s.dialog.line.text.length)talk()};
  const opt=i=>{complete();while(s.dialog.index!==i)tap('ArrowDown');talk()};
  const at=n=>{p().x=n.x;p().y=Math.max(n.y,run('scene.min'));play.refresh(true);near(n.id)};
  const visit=(place,id)=>{travel(place);at(s.nodes.find(n=>n.id===id));talk()};
  const once=(n,job)=>{
    near(n);assert(get('nearLabel').textContent===streetBook.handoff(s,n).label);
    press('E');for(let i=0;i<6;i++){repeat('E');frames(3,false)}
    layer('world');eq(s.job,job);release('E');
  };
  const inspect=()=>{assert(bookmark.valid(bookmark.make()),'bookmark rejects a genuine state');eq(db().coins,46+db().lifetime.in-db().lifetime.out)};
  const html=fs.readFileSync(path.join(__dirname,'play.html'),'utf8');
  assert(!html.includes('onclick='));assert(!html.includes('data-k="KeyW"'));
  eq(s.place,'street');near('qi');eq(db().coins,46);inspect();
  const stationary=pos();
  for(const id of ['view','neighborhood','streetView','roam','footHints','nearAction']){
    for(const name of ['onpointerdown','onpointermove','onpointerup','onclick'])get(id)[name]?.({clientX:100,clientY:131});
  }
  for(const k of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])hold(k,11);
  same(pos(),stationary);eq(s.job,0);eq(accesses.length,0);
  talk();opt(1);frames(120);back();eq(s.dialog.index,1);opt(0);complete();talk();layer('world');eq(s.job,1);
  // Actual street-to-shop-to-river round trip. No coordinate jumps or mouse events.
  walk('A',84,'street');walk('W',49,'noodle');once('zhou',2);
  same(db().food,[1,1,1,0,0,0]);hold('s',48);walk('D',70,'street');walk('S',43,'pier');once('yu',3);
  near('yu');talk();complete();talk();opt(1);complete();talk();complete();talk();layer('world');eq(s.take,'keep');
  walk('W',54,'street');walk('D',28,'street');once('qi',4);
  eq(db().coins,58);eq(db().xp,24);eq(ledger.equipped(4).id,'twin');
  talk();back();eq(db().coins,58);
  walk('A',97,'street');walk('W',48,'noodle');once('zhou',4);assert(s.served);eq(db().food[0],2);
  talk();opt(0);page('food');tap('ArrowDown');tap('ArrowRight');eq(s.page.pos,1);eq(s.page.side,1);
  press('e');layer('cut');repeat('e');release('e');talk();page('food');
  eq(db().coins,54);eq(db().food[1],2);eq(db().tasted.length,0);eq(s.page.pos,1);
  back();layer('talk');eq(s.dialog.index,0);back();layer('world');inspect();
  walk('s',43,'street');walk('d',103,'street');talk();opt(0);eq(ledger.equipped(5).id,'blink');back();
  tap('Space');frames(15);tap('Space');frames(3);assert(p().airStep);eq(p().a.kind,'blink');
  frames(92);eq(p().airStep,false);inspect();
  console.log('OK · WASD only, one E per handoff, closeup history, hot food, earned moves, no spill into combat');

  start();
  let passages=0,objects=0,paths=0;
  for(const k of Object.keys(world)){
    for(const dest of Object.keys(world)){
      const list=wards.route(k,dest);
      if(k===dest){eq(list.length,0);continue}
      let from=k;
      for(const edge of list){assert(wards.links(from).some(n=>n.to===edge.to&&n.k===edge.k&&n.x===edge.x));from=edge.to}
      eq(from,dest);paths++;
    }
    const exits=wards.links(k);
    eq(new Set(exits.map(e=>e.to)).size,exits.length,k+' has duplicate exits');
    for(const edge of exits){
      travel(k);p().x=edge.x;p().y=427;
      hold(edge.k,56);eq(s.place,edge.to,k+' '+edge.k+' → '+edge.to);
      assert(!s.fighting);assert(!lab.grip);eq(run('Object.keys(down).length'),0);
      if(wards.roomBack[edge.to]===k)near({comic:'li',video:'nan',noodle:'zhou',soup:'gui'}[edge.to]);
      // Do not teleport back to an ideal doorway. The inverse key must work
      // unassisted from the actual landing, including the stairs in the comic shop.
      const back={A:'D',D:'A',W:'S',S:'W'}[edge.k];
      const matches=wards.links(edge.to).filter(n=>n.to===k);
      eq(matches.length,1);eq(matches[0].k,back);
      hold(back,56);eq(s.place,k,edge.to+' '+back+' → '+k);
      passages++;
    }
    travel(k);
    for(const n of s.nodes){
      if(n.k)continue;
      at(n);talk();
      if(n.id==='staff'){layer('world');assert(s.tip.includes('三人'))}
      else{layer('talk');frames(25);complete();back();layer('world')}
      objects++;
    }
  }
  eq(passages,30);eq(paths,156);eq(db().visits.length,13);eq(db().stamps.filter(n=>n.startsWith('visit')).length,3);
  const paid=db().coins;for(const k of Object.keys(world))travel(k);eq(db().coins,paid);inspect();
  console.log('OK ·',passages,'directed exits with immediate returns,',paths,'ordered routes,',objects,'nearby actions and one-time exploration');
  for(const reverse of [false,true]){
    start();
    if(reverse){visit('wharf','boat');back()}
    visit('qin','strings');back();assert(ledger.learned(ledger.byName('chord')));
    if(!reverse){visit('wharf','boat');back()}
    visit('qin','strings');back();assert(ledger.learned(ledger.byName('mirror')));inspect();
  }
  start();visit('street','cat');opt(0);assert(s.pet);back();
  visit('pier','watch');opt(0);back();eq(ledger.equipped(5).id,'still');
  visit('foodlane','lamp');opt(0);back();assert(ledger.learned(ledger.byName('wheelFire')));
  visit('red','qiu');opt(0);back();assert(ledger.present(run('lensID')));
  const before=db().owned.length;visit('red','qiu');opt(0);back();eq(db().owned.length,before);
  p().hp=16;p().qi=0;visit('qin','xu');opt(0);back();eq(p().hp,p().max);eq(p().qi,200);
  inspect();
  const order=(...args)=>ledger.order(...args);
  const unchanged=fun=>{
    const state=JSON.stringify([db(),p().hp,p().qi]);
    const result=fun();assert(!result.ok,JSON.stringify(result));
    eq(JSON.stringify([db(),p().hp,p().qi]),state,'failed purchase mutated state');
  };
  start();travel('noodle');
  assert(order('meal',0,'here').ok);eq(p().hp,120);eq(p().max,120);eq(db().coins,38);
  unchanged(()=>order('meal',0,'here'));unchanged(()=>order('meal',0,'bag'));
  unchanged(()=>order('meal',5,'pack'));unchanged(()=>order('book','2-5',true));
  p().hp=58;assert(order('meal',0,'bag').ok);eq(p().hp,88);eq(db().extra[2],1);
  p().qi=15;assert(order('meal',2,'bag').ok);eq(p().qi,45);eq(db().extra[4],1);
  assert(order('meal',1,'bag').ok);eq(db().coins,44);eq(db().xp,20);
  travel('soup');for(let i=3;i<6;i++){
    const coins=db().coins;
    assert(order('meal',i,'pack').ok);assert(ledger.first(i));eq(db().coins,coins-menuFood[i][1]);
    assert(order('meal',i,'bag').ok);assert(!ledger.first(i));eq(db().food[i],0);
  }
  same(db().extra,[1,1,1,1,1,1]);eq(db().level,2);eq(db().points,6);
  eq(db().coins,60);eq(db().stamps.filter(k=>k.startsWith('taste')).length,2);
  assert(order('meal',4,'pack').ok);p().hp=17;assert(order('meal',4,'bag').ok);eq(p().hp,42);eq(db().extra[1],1);inspect();
  start();travel('noodle');for(let i=0;i<3;i++){talk();opt(1);layer('ask');talk();back()}
  eq(db().hung,3);eq(db().coins,47);talk();opt(1);back();eq(db().coins,47);eq(db().hung,3);inspect();
  start();travel('noodle');run("charge('核对',45)");
  for(const action of [['meal',0,'pack'],['meal',1,'here']])unchanged(()=>order(...action));
  travel('market');unchanged(()=>order('trinket',7));unchanged(()=>order('forge',2));
  travel('comic');unchanged(()=>order('book','2-5',true));travel('video');unchanged(()=>order('tape',1));
  eq(db().coins,1);inspect();console.log('OK · six meals, third and sixth dish milestones, packed food, free bowls, affordability and XP');

  start();tab();page('hero');talk();page('stats');
  for(let i=0;i<4;i++)tap('d');eq(s.page.allocate[0],3);eq(db().stat[0],0);back();eq(db().points,3);
  talk();tap('s');tap('s');tap('d');tap('d');tap('d');talk();eq(p().max,140);eq(p().hp,140);
  p().hp=4;unchanged(()=>order('stats',[0,0,0,0,0,0]));
  p().hp=70;tap('w');eq(s.page.pos,3);talk();layer('ask');back();eq(db().points,0);talk();talk();eq(db().points,3);eq(p().hp,40);
  tap('d');page('skills');tap('w');eq(s.page.value.id,'grab');talk();assert(s.training);talk();page('skills');eq(s.page.pos,6);
  tap('d');page('bag');tap('s');talk();page('jewels');tap('s');talk();layer('ask');back();same(db().acc,[0,2]);
  talk();tap('s');talk();same(db().acc,[0,1]);talk();same(db().acc,[0]);back();page('bag');
  tap('d');page('atlas');const atMap=pos();tap('s');talk();page('guide');back();page('atlas');same(pos(),atMap);
  tap('d');page('settings');talk();page('controls');back();tap('s');tap('s');talk();assert(run('softMotion'));talk();assert(!run('softMotion'));tab();
  inspect();
  start();travel('market');run("settle('核对',920,0,0,true)");
  for(const [id,g,m] of h.stock){
    const old=db().coins;assert(order('trinket',id).ok);eq(db().coins,old-g-m*16);
    unchanged(()=>order('trinket',id));
  }
  unchanged(()=>order('wear',5));assert(order('wear',5,1).ok);same(db().acc,[0,5]);
  assert(order('forge',5).ok);assert(order('forge',5).ok);eq(run('blueRegen()'),16);
  unchanged(()=>order('forge',5));unchanged(()=>order('heart',1));
  assert(order('build',0,false).ok);assert(order('wear',7,1).ok);
  assert(order('build',1,false).ok);assert(order('wear',6,1).ok);assert(order('build',2,false).ok);
  p().ranged=2;assert(order('build',0,true).ok);eq(p().ranged,2);same(db().acc,[0,5]);
  assert(order('build',1,true).ok);same(db().acc,[0,7]);assert(order('build',2,true).ok);same(db().acc,[0,6]);
  inspect();console.log('OK · M folio, refundable stats, two charm slots, forge ranks, route page, reduced motion and three loadouts');

  start();walk('d',85,'street');walk('w',52,'comic');
  near('li');talk();opt(0);page('books');eq(s.page.pos,0);
  eq(ledger.library.length,40);eq(ledger.shelves.length,16);
  const v=s.page.value,old=db().coins;
  talk();tap('s');talk();page('compare');talk();page('books');eq(s.page.value,v);
  talk();talk();layer('world');assert(s.training);tap('j');frames(23);assert(s.training.hits>0);
  tap('r');eq(s.training.hits,0);eq(s.training.damage,0);talk();page('books');eq(db().coins,old);
  talk();tap('s');tap('s');talk();layer('cut');frames(114);page('books');
  eq(db().coins,old-v.cost);assert(ledger.worn(v));assert(ledger.learned(v));
  unchanged(()=>order('book',v.key,true));back();layer('talk');eq(s.dialog.index,0);back();inspect();
  start();travel('comic');run("settle('核对',876,0,0,true)");
  for(const m of ledger.shelves){
    const fresh=!ledger.learned(m),balance=db().coins;
    assert(order('book',m.key,fresh).ok);eq(db().coins,balance-(fresh?m.cost:0));
    unchanged(()=>order('book',m.key,true));eq(ledger.equipped(m.s),m);
  }
  eq(db().extra[3],1);eq(db().extra[1],1);inspect();
  start();travel('video');for(let i=0;i<tapes.length;i++){
    const balance=db().coins;assert(order('tape',i).ok);assert(order('tape',i).ok);eq(db().coins,balance-(i?10:0));
  }
  const shield=JSON.stringify([db(),p(),pos()]);
  let totalDamage=0;
  for(const m of ledger.library){
    assert(fight.startPractice(m));play.show('world');
    unchanged(()=>order('meal',0,'bag'));assert(!bookmark.save().ok);
    if(m.s<=1)tap(m.keys);
    else if(m.s<=3){press('l');tap(m.s===2?'j':'k');release('l')}
    else if(m.s===4){tap('Space');frames(10);tap('l')}
    else if(m.id==='grab'){tap('l');frames(16);assert(lab.grip);tap('j')}
    else{if(m.id==='parry')frames(78);hold('l',17)}
    frames(2);if(m.id!=='grab')eq(p().a?.kind,m.id,m.name);
    frames(110);
    if(!['blink','dodge'].includes(m.id))assert(s.training.hits&&s.training.damage,m.id+' cannot hit the wooden target');
    totalDamage+=s.training.damage;
    eq(p().hp,p().max);eq(p().qi,200);talk();
    eq(JSON.stringify([db(),p(),pos()]),shield,'drill affected real progression '+m.name);
  }
  inspect();eq(storage.size,0);assert(accesses.every(k=>k==='jiudu.study.town.v1'));accesses.length=0;
  console.log('OK · 16 covers and 40 manual drills using actual keys,',totalDamage,'sandbox damage, zero charges or awards');

  // Deliberately isolated browser-local trial slot. Damaged entries must not be imported.
  const key='jiudu.study.town.v1';
  assert(bookmark.save().ok);eq(accesses.length,1);eq(storage.size,1);
  const json=storage.get(key);
  for(const change of [
    x=>x.v=99,x=>x.where='unknown',x=>x.data.slots[5]=2,x=>x.data.stat[0]=9,x=>x.data.builds[2]={s:[9]},
    x=>x.data.owned.push(99),x=>x.data.tasted=[3,3],x=>x.data.food[0]=-1,x=>x.data.trainingWins=null,
    x=>x.data.acc=[0,0],x=>x.data.ranks='no',x=>x.data.coins=0.4,x=>x.data.level=0,
    x=>x.data.flags.push('<b>'),x=>x.data.cashbook.push(['<img>',0,0,0,0,0]),
    x=>x.trip.take='??',x=>x.trip.job=8,x=>x.trip.won.push('tunnel'),x=>x.trip.served=true,x=>x.hp=0
  ]){
    const value=JSON.parse(json);change(value);storage.set(key,JSON.stringify(value));
    assert(!bookmark.inspect(),String(change));
  }
  storage.set(key,'{oops');assert(!bookmark.inspect());storage.set(key,json);
  start();eq(s.place,'street');talk();opt(0);back();eq(s.job,1);play.start(true);eq(s.place,'video');eq(s.job,0);
  same(db().practice,[0,0,0]);eq(db().lesson,2);eq(db().coins,26);inspect();
  start();tap('j');frames(4);unchanged(()=>order('stats',[1,0,0,0,0,0]));assert(!bookmark.save().ok);
  eq(storage.get(key),json);start();assert(accesses.every(k=>k===key));
  run("settle('满级核对',0,9999,0,true)");eq(db().level,12);inspect();assert(bookmark.save().ok);
  const good=storage.get(key);
  const setter=run('localStorage').setItem;
  run('localStorage').setItem=()=>{throw Error('storage unavailable')};
  assert(!bookmark.save().ok);eq(storage.get(key),good);run('localStorage').setItem=setter;
  console.log('OK · bookmark round trip, invalid inputs, full storage, level cap and isolation from adventure saves');
  // Each round begins with a real street invitation. Leave early after the
  // requested hit, bookmark at the video store and come back to finish it.
  for(let i=0;i<tapes.length;i++){
    const [,title,goal,slot,id,root]=tapes[i],m=ledger.byKey(run('priceKey('+slot+','+id+')'));
    start();travel('video');talk();opt(0);page('tapes');
    for(let j=0;j<i;j++)tap('s');
    talk();if(i)talk();
    eq(db().lesson,i);eq(db().coins,46-(i?10:0));tab();
    let rounds=0;
    while(db().lesson===i&&rounds++<8){
      const before=db().practice[i];
      travel('street');tap('j');
      if(i===0)frames(42);
      if(i===1){tap('Space');frames(10);tap('j');frames(40)}
      if(i===2){hold('l',17);frames(56)}
      assert(db().practice[i]<=before+1,title);
      if(db().lesson!==i)break;
      tab();tap('d');page('skills');assert(s.page.tip.includes(db().practice[i]+' / '+goal));tab();
      travel('video');assert(order('tape',i).ok);assert(bookmark.save().ok);
      const done=db().practice[i];
      play.start(true);eq(db().lesson,i);eq(db().practice[i],done);
    }
    eq(db().lesson,-1,title);eq(db().practice[i],goal);eq(ledger.equipped(slot),m);
    eq(db().extra[root],1);eq(db().coins,46-(i?10:0));
    const lines=db().cashbook.filter(row=>row[0]==='录像 · '+tapes[i][0]);
    eq(lines.length,1);eq(lines[0][2],24);eq(lines[0][5],1);
    travel('video');unchanged(()=>order('tape',i));assert(bookmark.save().ok);
    play.start(true);eq(db().lesson,-1);eq(db().practice[i],goal);assert(ledger.learned(m));inspect();
  }
  console.log('OK · all three rentals, keyboard hits, progress display, interruptions, permanent rewards and no repeat charges');
  await require('./crossroads-test.cjs')(make);
  await require('./sprint-test.cjs')(make);
  await require('./encounters.cjs')(make);
}
test().catch(e=>{console.error(String(e.stack||e).split('\n').map(s=>s.slice(0,330)).slice(-14).join('\n'));process.exitCode=1});
