// One continuous progression record. Put the actor next to people and
// destinations to save walking time. Only actual strikes, learned moves,
// earned money and shop operations count. No item/XP/flag injection.
const assert=require('node:assert/strict'),eq=assert.equal;
module.exports=async function campaign(h,{near,combat,interact}){
  const {run,player:p,s,start,travel,frames,hold,tap,db,ledger,bookmark,play,wait,stock,storage}=h;
  const owns=id=>ledger.learned(ledger.byName(id));
  const order=(...args)=>{
    const reply=ledger.order(...args);
    assert(reply.ok,args.join('/')+' '+reply.text+' '+db().coins);
    return reply;
  };
  const switchTo=id=>order('book',ledger.byName(id).key);
  const finish=()=>{for(let j=0;s.layer==='talk'&&j<5;j++)tap('k');eq(s.layer,'world')};
  const doAt=(where,what,choose=true)=>{
    travel(where);near(what);if(choose)interact();else tap('e');finish();
  };
  const snapshot=()=>{
    assert(bookmark.valid(bookmark.make()),'progress not bookmarkable at '+s.place);
    const b=JSON.stringify(bookmark.make());
    assert(bookmark.save().ok,'cannot save '+s.place);play.start(true);
    eq(JSON.stringify(bookmark.make()),b,'progress changed after restoring '+s.place);
    eq(storage.size,1);
    eq(db().coins,46+db().lifetime.in-db().lifetime.out);
  };
  start();
  doAt('street','qi');eq(s.job,1);
  for(const [k,id] of [['noodle','zhou'],['pier','yu'],['street','qi'],['noodle','zhou']])doAt(k,id,false);
  assert(s.served&&owns('twin'));
  doAt('street','qi');doAt('pier','watch');doAt('red','qiu');doAt('foodlane','lamp');
  assert(owns('blink')&&owns('still')&&owns('wheelFire')&&ledger.present(10));
  for(let i=0;i<3;i++)order('meal',i,'bag');
  travel('soup');for(let i=3;i<6;i++)order('meal',i,'here');
  eq(db().tasted.length,6);snapshot();
  // Hit each tape target with the corresponding active slot. Store the first
  // technique too, then train an entire second style in the same record.
  switchTo('beam');
  for(const [index,row] of h.tapes.entries()){
    travel('video');order('tape',index);
    for(let n=0;n<12&&db().lesson===index;n++){
      doAt('qin','xu');
      travel('street');tap('j');
      if(index===0)frames(44);
      if(index===1){tap('Space');frames(10);tap('j');frames(39)}
      if(index===2){hold('l',18);frames(56)}
    }
    eq(db().lesson,-1,row[0]);eq(db().practice[index],row[2]);
    assert(ledger.learned(ledger.byKey(row[3]+'-'+row[4])));
    travel('video');snapshot();
  }
  switchTo('beam');switchTo('forge');switchTo('spin');
  for(let n=0;db().master[2]<18&&n<30;n++){
    doAt('qin','xu');travel('street');tap('j');hold('l',17);frames(64);
  }
  assert(owns('returning'),'ranged mastery '+db().master);
  doAt('qin','xu');order('build',0,false);
  for(const where of ['alley','foodlane','tower']){
    travel(where);
    if(where==='tower'){near('seal');interact();tap('j')}
    wait(()=>!!s.fighting);combat();frames(70);
    if(where==='alley'){
      assert(run('images.alley!==images.shutters'));
      near('print');interact();finish();assert(ledger.present(7));snapshot();
      assert(run('images.alley!==images.shutters'));
      assert(s.nodes.some(n=>n.id==='duel'));
    }
    if(where==='foodlane'){near('lamp');interact();finish();assert(owns('craneKick'))}
    if(where==='tower'){near('photo');tap('e');finish();assert(owns('sixRay'));assert(ledger.present(4))}
    doAt('qin','xu');order('build',0,true);
  }
  const till=()=>{
    const before=db().coins;
    for(const d of run('drops.slice()')){
      if(d.got||d.z>0)continue;
      p().x=d.x;p().y=d.y;frames(2,false);
    }
    assert(db().coins>=before);
  };
  const budget=ledger.shelves.reduce((cost,m)=>cost+(ledger.learned(m)?0:m.cost),0)+
    stock.reduce((cost,[i,g,m])=>cost+(ledger.present(i)?0:g+16*m),0)+154;
  let seconds=0;
  for(let leg=0;leg<15;leg++){
    travel('wharf');wait(()=>!!s.fighting);
    const old=db().lifetime.hero;
    seconds+=combat(()=>db().lifetime.hero>=old+8);
    wait(()=>!p().a&&p().stun<=0,70);
    if(!leg){
      near('staff');tap('e');finish();assert(owns('staff'));
      near('boat');tap('e');finish();assert(run("flag('ship')"));
    }
    till();
    doAt('qin','xu');snapshot();
    if(db().master[0]>=18&&db().master[1]>=18&&db().coins>=budget)break;
  }
  assert(owns('gate')&&owns('swallow'),'masteries '+db().master);
  assert(db().coins>=budget,'earned '+db().coins+' of '+budget);
  for(let i=0;i<2;i++)doAt('qin','strings',false);
  assert(owns('chord')&&owns('mirror'));
  travel('market');
  for(const [id] of stock)if(!ledger.present(id))order('trinket',id);
  order('wear',5,1);order('forge',5);order('forge',5);
  order('heart',1);order('build',1,false);snapshot();
  travel('comic');
  for(const m of ledger.shelves)if(!ledger.learned(m))order('book',m.key,true);
  order('heart',2);order('build',2,false);
  const all=()=>ledger.library.filter(ledger.learned).length;
  eq(all(),40);eq(db().owned.length,12);eq(db().visits.length,13);
  for(let i=0;i<3;i++){order('build',i,true);snapshot();eq(all(),40)}
  assert(db().acc.includes(5));eq(db().ranks[5],2);eq(db().inner,2);
  assert(s.won.includes('tower')&&s.won.includes('wharf')&&s.served&&s.job===4);
  assert(ledger.library.every(m=>ledger.learned(m)));
  const expected=JSON.stringify(bookmark.make());
  start();eq(db().coins,46);assert(!s.served);assert(run('images.alley===images.shutters'));
  play.start(true);eq(JSON.stringify(bookmark.make()),expected);
  console.log('OK · one record: 40 techniques, 12 charms, 6 dishes, 3 tapes, 3 builds, 13 destinations. Earned, spent, retained',
    db().lifetime.in,db().lifetime.out,db().coins,'level',db().level,'masteries',db().master,'bridge bot s',Math.round(seconds));
};
