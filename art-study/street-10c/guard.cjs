'use strict';
// A boxer shows his raised wrists before spending one high block. The regular
// guard function still checks target state, facing, height and attack type.
module.exports=({sub,before})=>{
  sub('crew10',"const braced=f=>f.role10==='heavy'",`const high=f=>forge.modern()&&f.role10==='boxer'&&f.a?.id10==='lead'&&
    !f.a.did&&!f.a.read&&f.a.t>=.02&&f.a.t<=.25;
  const braced=f=>high(f)?!f.a.blocked10:f.role10==='heavy'`);
  sub('crew10','const brace=braced(f);','const brace=braced(f)||high(f);');
  before('crew10','if(heavy){bigMan(frame,atlas,scale,brace);',`if(!heavy&&brace){
      c.save();
      c.translate(1,-1);
      mask([-22,-73,-22,-83,-12,-82,0,-73,14,-82,21,-80,18,-68,12,-57,-15,-55,-22,-62]);
      stamp('motion',12,.405,1,6);
      c.restore();
    }`);
  // Display only. Keep the same label generation and RNG calls either way.
  sub('combat','Object.assign(labels.at(-1), { target: f.id, source: a, sum: total });',
    'if(forge.digits())Object.assign(labels.at(-1), { target: f.id, source: a, sum: total });else labels.pop();');
};
