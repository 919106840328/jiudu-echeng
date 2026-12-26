// Adventure uses the real input queue, 60 Hz simulation, reward and save paths.
function practiceGrip(kind='stick',x=500,y=0,hp=350){
  reset();still();boxes=[];player.dir=x>scene.width/2?-1:1;
  player.x=x;player.y=scene.min+42+y;player.qi=200;
  assert(known(5,1) && known(5,4));assert.equal(db.slots[5],4);
  return freshF(kind,player.dir*53,hp);
}
function tickDraw(n=1){for(let j=0;j<n;j++){sim(1/60);draw();}}
function liftL(){down.KeyL=false;heldQi=false;tickQiHold(player,0);}
function tapL(n=4){down.KeyL=true;key('KeyL');tickDraw(n);liftL();}
function catchF(f){
  tapL();tickDraw(7);
  assert.equal(grappleState.grip?.f,f);
  assert.equal(f.hp,f.max);
}
function send(k){down[k]=true;key('KeyK');down[k]=false;tickDraw(36);}

// Neither a new character nor an imported save needs a purchase or an equipped grab.
for(const imported of [false,true]){
  reset();still();boxes=[];player.dir=1;player.x=500;
  if(imported)db=normalizeSave(JSON.parse(exportState()));
  assert.deepEqual(db.known,[]);
  assert.equal(db.slots[5],4);assert(known(5,1)&&known(5,2)&&known(5,4));
  assert.equal(books[5][2][2][1],0);
  const f=freshF('stick',53,98);
  catchF(f);key('KeyJ');tickDraw(10);assert.equal(f.hp,92);
  key('Space');tickDraw(2);assert(!f.held);
}
reset();still();player.qi=200;
down.KeyL=true;key('KeyL');tickDraw(11);assert(!player.a&&!player.qiHold);
tickDraw(1);assert.equal(player.qiHold?.kind,'beam');
liftL();assert.equal(player.a?.kind,'beam');assert(!grappleState.grip);
// An old slot-zero save still holds the original parry after the migration.
reset();still();db.slots[5]=0;db=normalizeSave(JSON.parse(exportState()));
assert.equal(db.slots[5],0);assert(known(5,1)&&known(5,4));
down.KeyL=true;key('KeyL');tickDraw(11);assert(!player.a);
tickDraw(1);assert.equal(player.a?.kind,'parry');
liftL();assert(!grappleState.grip && !player.qiHold);

reset('comic');still();slot=5;panel='book';
const wallet=db.coins;
inventoryAction('buy',2,player);inventoryAction('buy',2,player);
assert.equal(db.coins,wallet);assert.deepEqual(db.known,[]);
assert(known(5,2));assert.equal(db.slots[5],4);
assert.equal(moveKeys[5][2],'grab');
assert.equal(normalizeSave(JSON.parse(JSON.stringify(db))).slots[5],4);
{
  const foe=practiceGrip();
  db.known.push('5-2');db.slots[5]=2;
  db.coins-=12;db.lifetime.out+=12;
  const oldBalance=db.coins,oldSpent=db.lifetime.out;
  db=normalizeSave(JSON.parse(JSON.stringify(db)));
  assert.equal(db.coins,oldBalance);assert.equal(db.lifetime.out,oldSpent);
  assert.equal(db.slots[5],2);assert.equal(displayedArt(5),4);
  catchF(foe);
  key('Space');tickDraw(3);assert(!foe.held);
  tapL(13);tickDraw(2);assert.equal(player.a?.kind,'beam');
  assert.equal(db.slots[5],2);
}
for (const [spot,k,wall] of [[128,'KeyA','左墙'],[world.street.width-129,'KeyD','右墙'],[488,'KeyW','后景']]){
  const f=practiceGrip('stick',spot);catchF(f);
  down.KeyD=spot===488;tickDraw(15);down.KeyD=false;
  if(spot===488)assert(player.x>spot && grappleState.grip.travel>0);
  key('KeyJ');key('KeyJ');key('KeyJ');key('KeyJ');
  down[k]=true;key('KeyK');down[k]=false;
  tickDraw(87);
  assert.equal(f.embed,wall);assert.equal(f.hp,350-18-15);
  assert(!grappleState.grip && !f.flight);
  key('KeyJ');tickDraw(22);
  assert(!f.embed && f.crater.broken);
  assert.equal(f.hp,350-18-15-45);
  tickDraw(76);assert(!f.exit21 && f.z===0);
}
{
  const f=practiceGrip('shade');tapL(1);key('KeyJ');tickDraw(14);
  assert.equal(grappleState.grip?.count,1);assert.equal(f.hp,344);
  hurtP(7,f.x);assert(!f.held && !grappleState.grip);
}
{
  const f=practiceGrip();catchF(f);key('KeyK');tickDraw(4);
  hurtP(7,f.x);tickDraw(50);assert(!f.flight && !f.embed && !f.held && !player.toss);
}
{
  const f=practiceGrip();catchF(f);send('KeyW');assert(f.embed);
  tapL(14);tickDraw(48);assert(!f.embed && f.crater.broken);
}
{
  const f=practiceGrip('paper',490,0,33);catchF(f);
  key('KeyJ');key('KeyJ');key('KeyJ');tickDraw(73);send('KeyW');
  assert(f.dying && f.embed);assert.equal(db.storyKill,1);
  const xpAfter=db.xp;tickDraw(170);
  assert(!foes.includes(f));assert.equal(db.storyKill,1);assert.equal(db.xp,xpAfter);
}
for(const state of ['grip','throw','wall']){
  const f=practiceGrip();catchF(f);
  if(state==='throw'){key('KeyK');tickDraw(6);}
  if(state==='wall')send('KeyW');
  travel('comic');travel('street');
  assert(!grappleState.grip && !f.held && !f.flight && !f.embed && !f.crater);
  assert.equal(grappleState.scars.length,0);tickDraw(5);
}
for(const kind of ['crane','cutter']){
  const f=practiceGrip(kind);tapL();tickDraw(23);assert(!grappleState.grip && !f.held);
}
for(const [k,name] of [['KeyJ','forge'],['KeyK','spin'],['Space','dodge']]){
  practiceGrip();db.known.push('2-1','3-1');db.slots[2]=db.slots[3]=1;
  down.KeyL=true;key('KeyL');tickDraw(16);key(k);liftL();tickDraw(2);
  assert.equal(player.a?.kind,name);assert(!shots.length && !grappleState.grip);
}
{
  practiceGrip();down.KeyL=true;key('KeyL');tickDraw(3);pause();resume();liftL();tickDraw(20);
  assert(!player.a && !grappleState.grip && !shots.length);
}
{
  const f=practiceGrip();catchF(f);tickDraw(195);
  assert(!grappleState.grip && !f.held && !f.flight && f.hp<350);
}
console.log('Permanent grab, legacy slots, queue, three walls, wave, death, travel, interruption, bosses, modifiers and timeout OK');
