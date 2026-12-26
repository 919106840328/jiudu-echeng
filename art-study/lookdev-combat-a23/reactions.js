// The last shoulder drawing continues into the free arc, rolling into the
// fourth drawing when the masked head has passed above the boots.
function flightFigureA2(f) {
  const a=f.flight,q=a.q;
  if(!a.free)return;
  c.save();
  c.scale(a.d,1);
  const carryOffset=20*(1-q)**2;
  c.translate(carryOffset,-f.z-49-carryOffset);
  if(q<.55) {
    const tilt=curve21([[0,.11],[.16,.41],[.38,1.22],[.55,2.1]],q)[0];
    foe22(f,2,0,0,tilt);
  } else {
    const tilt=curve21([[.55,-.21],[.75,-.10],[1,a.wall?0:.58]],q)[0];
    foe22(f,3,0,0,tilt);
  }
  if(!softMotion && q<.65) {
    c.globalAlpha=.4*(1-q);
    ribbon(0,0,66,-.75,1.66,3,.93,'#fff0c8');
  }
  c.restore();
}
// The opening and the exit share the very same edge, scale and orientation.
// At full depth the wall occludes the head and far arm. Boots stay outside.
function wallBody22(f,angle,mask,offset) {
  c.save();c.translate(0,offset);
  const lip=68-59*mask;
  pathA2([-82,-96,lip+2,-96,lip-5,-39,lip,-28,lip+4,-13,lip-3,0,lip+8,15,66,33,81,90,-82,90]);
  c.clip();
  foe22(f,3,0,0,angle);
  c.restore();
}
function pinnedBody21(f,h) {
  const t=h.age*60;
  const [offset,roll,mask]=curve21([[0,0,0,0],[2,-3,-.17,.54],
    [5,-2,-.44,1],[9,9,-.15,.88],[14,6,-.30,1],[21,7,-.26,1]],t);
  const wobble=Math.sin(t*.19)*(f.dying?0:.064)*easeA2((t-11)/8);
  wallBody22(f,roll*(h.back?1:.6)+wobble,mask,offset);
}
function recoilPose21(f,info) {
  const row=rowA2(f),size=sizeA2(f), exit=f.exit21;
  c.save();
  if(exit) {
    const [rot,mask,offset]=curve21([[0,exit.back?-.26:-.16,1,7],[.045,-.38,.83,2],
      [.105,-.30,.16,-3],[.16,-.15,0,-1],[.28,.02,0,0],
      [.44,.38,0,2],[.56,.69,0,16]],exit.t);
    c.translate(0,-f.z-49);c.scale(exit.d,1);
    wallBody22(f,rot,mask,offset);
    c.restore();return;
  }
  const r=f.reacting,q=r.t/r.life;
  c.scale(-r.d,1);
  if(r.kind==='gut') {
    const curl=curve21([[0,0.13],[0.25,0.38],[0.61,0.29],[1,0]],q)[0];
    c.translate(0,-f.z-37);c.rotate(curl);
    c.translate(0,37);
    stamp('duel',row*4,size,1,7);
  } else if(r.kind==='rise' || r.kind==='sweep') {
    const lift=r.kind==='rise';
    c.translate(0,-f.z-46);c.rotate((lift?-0.42:0.61)*Math.sin(q*Math.PI*0.94));
    c.translate(0,44);
    stamp('duel',row*4+2,size,1,7);
  } else {
    const arc=r.kind==='kick'?0.33:0.16;
    const bend=curve21([[0,0.35],[0.25,1],[0.6,0.55],[1,0]],q)[0];
    c.translate(0,-f.z-46);
    c.rotate(-bend*arc);c.translate(0,46);
    stamp('masks',row*4+3,size*0.96,1,7);
  }
  c.restore();
}
function sparks21() {
  for(const a of lab.pops) {
    const u=clamp(a.t/0.18,0,1),k=a.count;
    c.save();
    c.translate(proj(a.x,a.y),sightY(a.y)-a.z*depth(a.y));
    c.scale(a.d,1);
    c.rotate(k===2?-1.03:k===3?0.76:k===4?-0.48:0);
    c.globalAlpha=(1-u)**1.5*0.92;
    const r=(k===4?66:k===2?47:35)*(0.66+u);
    for(let i=0;i<8;i++) {
      const a=i*TAU/8+0.13*Math.sin(i*12);
      c.save();c.rotate(a);
      const n=r*(i%2===0?1:0.62);
      poly([u*13,-2,n,0,5+u*13,1.8],i%3?'#ffe9a8':'#fffdf3');
      c.restore();
    }
    const l=8+4*(1-u);
    poly([-l,2,-1,-5,l*1.35,-1,1,6],'#fffae5');
    c.restore();
  }
}
function tickPops21(dt) {
  for (const a of lab.pops) a.t+=dt;
  lab.pops=lab.pops.filter(a=>a.t<0.18);
}
// Contact drives the short camera impulse. Reduced motion keeps all the pose
// changes, sounds and debris without a move, zoom or shake of the camera.
const oldCam21=camImpulse;
// Follow the fall back to street level while keeping the thrower in frame.
// The particles and actors must see the same crop, even when seeking.
function reviewCamera21() {
  const fall=softMotion?1:easeA2((lab.frame-dragTicks23-162)/30);
  const s=mix(1.77,1.43,fall);
  c.translate(480,288);c.scale(s,s);
  c.translate(-474-35*easeA2((lab.frame-28)/34)-11*fall,-287-69*fall);
}
camImpulse=function() {
  const feature=lab.review;
  const strike=lab.pops.at(-1);
  if(feature) reviewCamera21();
  if(!softMotion && strike) {
    const u=clamp(strike.t/0.18,0,1);
    const strength=strike.count===4?0.037:strike.count===2?0.024:0.012;
    const z=1+strength*(1-u)**2;
    const x=proj(strike.x,strike.y),y=sightY(strike.y)-strike.z;
    c.translate(x,y);c.scale(z,z);c.translate(-x,-y);
  }
  if(!feature) oldCam21();
};
