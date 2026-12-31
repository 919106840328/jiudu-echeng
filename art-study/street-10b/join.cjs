'use strict';
// Only transform strings read for this preview. The original v0.8 game and storage are separate.
module.exports=({f,sub,before,after})=>{
  sub('jiudu/native','const enemy=()=>J.active||street();','const enemy=()=>false;');
  after('combat','if ((f.schoolDummy && !f.artSpar) || f.spar || f.stun > 0 || f.z > 0) return;',
    "if(f.role10 && f.role10!=='master') return yard.step(f,p,dt);");
  after('combat','function hurtF(f, dmg, a, force, up = 0, kd = false, dx = player.dir) {',
    'if(yard.submerged(f)||yard.guarded(f,a,dx))return;');
  after('combat','function applyDamage(f, dmg, a, force, up = 0, kd = false, dx = player.dir) {','if(yard.submerged(f))return;');
  // Let a passing car leave the scene during a break without dealing damage or calling the next one.
  after('combat','function hurtP(raw, from, car = false, tier = 0) {',"if(yard.stage!=='fight')return;");
  sub('traffic','if (!vehicle && live >= nextCar) {',"if (yard.stage==='fight' && !vehicle && live >= nextCar) {");
  sub('traffic','if (f.dying || f.held || f.flight || f.embed || r.hit.has(f.id)',"if (yard.stage!=='fight' || f.dying || f.held || f.flight || f.embed || r.hit.has(f.id)");
  after('combat','function reward(a) {','if (yard.arena()) return;');
  sub('grapple/hold','foes.filter(f => !f.dying && !f.boss', 'foes.filter(f => !yard.submerged(f) && !f.dying && !f.boss');
  sub('grapple/hold','if (other===f || other.flight', 'if (other===f || yard.submerged(other) || other.flight');
  sub('loop','!sh.hit.has(f.id) &&','!yard.submerged(f) && !sh.hit.has(f.id) &&');
  sub('loop','if (f !== g && !f.dying && !g.dying &&','if (f !== g && !yard.submerged(f) && !yard.submerged(g) && !f.dying && !g.dying &&');
  before('loop','if (streetStall.active) streetStall.tick(dt);','yard.before(dt);');
  sub('loop','if (streetStall.active) streetStall.foeStep(f, p, dt);',
    "if(f.role10==='master')enemy(f,p,dt); else if (streetStall.active) streetStall.foeStep(f, p, dt);");
  // Cancel the original swing warnings and red footprints for the new hand-animated enemies.
  sub('sprites','if (a && !h && !a.did && !a.form3', 'if (!f.role10 && a && !h && !a.did && !a.form3');
  sub('sprites','if (!h && a && !a.feet09','if (!f.role10 && !h && a && !a.feet09');
  sub('sprites','if (a && !a.fist10 && !a.schoolArt && !a.form3', 'if (!f.role10 && a && !a.fist10 && !a.schoolArt && !a.form3');
  sub('sprites','flask.figure(f,poseInfo);','if (!yard.figure(f,poseInfo)) flask.figure(f,poseInfo);');
  before('render','streetScenery.ground();','yard.ground();');
  sub('render','shadow(x, sightY(f.y), s * (f.boss ?', 'if (!yard.submerged(f)) shadow(x, sightY(f.y), s * (f.boss ?');
  sub('render','let stack = people.map((f) => [f.y, () => fighter(f)]);',
    'let stack = people.map((f) => [f.y, () => fighter(f)]);yard.onlookers(stack);');
  after('hud','function smallBar3(f,pos,taken){','if(yard.submerged(f))return;');
  sub('hud',"nameH(103,24,'沈砚');","nameH(103,24,'沈烨');");
  sub('hud',"typeH(0,46,journey93.active?alley09.label():sub,12.8,", "typeH(0,46,yard.district(sub),12.8,");
  sub('stall/scuffle',"if(live<2.25||fire||live<f.retry71", "if(f.role10!=='boxer'||live<2.25||fire||live<f.retry71");
  sub('stall/scuffle',"&&abs(p.y-f.y)<=20){\n          change(f,'wind'", "&&abs(p.y-f.y)<=20&&yard.claim(f)){\n          change(f,'wind'");
  // No phone, save management or out-of-mode dialogs are reachable in this build.
  sub('world','  visitPayout(dest);','  if(!yard.arena())visitPayout(dest);');
  sub('school-combat','const living=()=>foes.filter(f=>!f.gone', 'const living=()=>foes.filter(f=>!yard.submerged(f)&&!f.gone');
  after('wind','function imminentHit(p, f) {','if(f.a?.crew10)return crew10.imminent(p,f);');
  // A hurled box or improvised stool takes the same turn as a fist or pole.
  before('street-scenery/cargo',"commit(f,abs(dx)<100?'smash':'hurl');",'if(!yard.claim(f))return;');
  // Combat and furniture use the same source as the adventure.
  sub('motion/forms','&&!f.held&&!f.embed&&','&&!f.held&&!f.embed&&!yard.submerged(f)&&');
  sub('motion/forms','||p.qiHold||streetStall.state?.carry','||p.qiHold||flask.drinking||streetStall.state?.carry');
  sub('street-scenery/cargo-art','||f.dir!==e.dir)return false;', '||f.dir!==e.dir||flask.drinking)return false;');
  after('motion/costumes','function render(f,sheet,i,rect){',"if(f?.role10==='ink')return ink10.paperFrame(sheet,i,rect);");
};
