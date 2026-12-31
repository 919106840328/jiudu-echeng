'use strict';
module.exports=({sub,before,after})=>{
  sub('combat','yard.guarded(f,a,dx)','(yard.guarded(f,a,dx)&&impact10c.block(f,a,dx))');
  before('combat',"attack('riposte');",'impact10c.turn(p,from);');
  after('combat','f.vx = dx * force * (f.boss ? 0.15 : 1);','impact10c.hit(f,a,dx,dmg,up,kd);');
  before('combat','if (can && a) reward(a);','if(can&&a)impact10c.air(a,a.dur);');
  before('combat','if (t >= a.dur) {\n    forms10.end(p,a);','impact10c.air(a,t);');
  after('grapple/motion','function tickRecoil21(f,dt) {','impact10c.step(f,dt);');
  after('grapple/reactions','function recoilPose21(f,info) {','if(impact10c.body(f))return;');
  sub('grapple/hold','(grappleState.reach ?? 83)+(step10?3:0)',
    '(grappleState.reach ?? 83)+Math.max(step10?3:0,impact10c.lean(f,p))');
  sub('sprites','if (!yard.figure(f,poseInfo)) flask.figure(f,poseInfo);',
    'const weight10c=impact10c.brace(f); if (!yard.figure(f,poseInfo)) flask.figure(f,poseInfo); impact10c.finish(weight10c);');
};
