// A2.3. All action curves are sampled in 60 Hz simulation frames. The hit-stop,
// enemy pose and contact cues therefore freeze together, even in slow motion.
const action21 = {
  jab:{contact:4,end:13,link:9,stop:2},
  knee:{contact:7,end:18,link:13,stop:4},
  elbow:{contact:6,end:17,link:12,stop:4},
  toss:{release:12,impact:28,link:19,end:25},
  finish:{contact:10,end:26}
};
const grabArts21=[null,action21.jab,action21.knee,action21.elbow];
function curve21(track,t) {
  let i=0;
  while(i<track.length-2 && t>track[i+1][0]) i++;
  const a=track[i],b=track[i+1],w=b[0]-a[0],s=clamp((t-a[0])/w,0,1);
  // Slope limiting prevents the hands or knees overshooting a locked contact.
  const slope=(l,r)=> l*r>0 ? 2*l*r/(l+r) : 0;
  const out=[];
  for(let j=1;j<a.length;j++) {
    const d=(b[j]-a[j])/w,prev=track[i-1],next=track[i+2];
    const m=prev?slope((a[j]-prev[j])/(a[0]-prev[0]),d):0;
    const n=next?slope(d,(next[j]-b[j])/(next[0]-b[0])):0;
    out.push(mix(a[j],b[j],s*s*(3-2*s))+w*s*(1-s)*((1-s)*m-s*n));
  }
  return out;
}
// Hip x/y, spine pitch, lead knee x/y, lead ankle x/y. Negative y goes up.
// The supporting ankle stays on the pavement through the entire knee strike.
const neutral21=[0,-49,0,28,-27,25,-6];
const holder21=[
  null,
  [[0,...neutral21],[2,-4,-46,-0.12,26,-26,25,-6],[4,7,-46,0.12,33,-26,25,-6],
    [6,9,-45,0.14,33,-26,25,-6],[10,1,-48,0.02,29,-27,25,-6],[13,...neutral21]],
  [[0,...neutral21],[3,-5,-42,0.17,26,-25,23,-6],[5,1,-45,0.045,31,-34,17,-11],
    [7,10,-55,-0.14,43,-55,14,-32],[8,11,-57,-0.16,44,-59,13,-37],
    [10,10,-55,-0.12,43,-56,13,-33],[13,4,-47,0.05,35,-34,21,-12],
    [15,1,-43,0.09,31,-24,25,-6],[18,...neutral21]],
  [[0,...neutral21],[3,-3,-54,-0.15,27,-29,25,-6],[5,4,-50,0.10,32,-27,25,-6],
    [6,9,-41,0.28,37,-23,25,-6],[8,11,-40,0.33,38,-22,25,-6],
    [12,6,-45,0.14,32,-25,25,-6],[17,...neutral21]]
];
// Matched victim curves. Pelvis, waist pitch, trailing leg pitch and head lag.
// The pelvis follows the knee up before the feet leave the ground.
const rest21=[68,-39,0,0,0];
const captive21=[
  null,
  [[0,...rest21],[3,65,-40,-0.04,0,0],[4,69,-38,-0.19,0.03,0.06],
    [6,76,-35,-0.42,0.09,0.12],[9,73,-36,-0.25,0.04,-0.05],[13,...rest21]],
  [[0,...rest21],[3,64,-37,-0.12,0,0.02],[6,60,-38,-0.31,0.08,-0.04],
    [7,62,-48,-0.47,0.05,0.07],[8,65,-56,-0.61,-0.05,0.16],
    [10,68,-59,-0.52,-0.26,0.11],[12,70,-53,-0.38,-0.32,-0.02],
    [15,71,-34,-0.23,-0.05,-0.09],[18,...rest21]],
  [[0,...rest21],[3,66,-41,0.09,0,0],[5,64,-40,0,0,0.03],
    [6,65,-33,-0.38,-0.12,0.03],[8,69,-27,-0.68,-0.21,-0.09],
    [11,72,-30,-0.53,-0.1,0.04],[14,70,-37,-0.23,0,0.1],[17,...rest21]]
];
const stepTime21=g=>g.beat>0 ? 60*(g.span-g.beat):0;
function pair21(g) {
  const t=stepTime21(g), active=g.beat>0;
  const hero=active?curve21(holder21[g.count],t):neutral21.slice();
  const foe=active?curve21(captive21[g.count],t):rest21.slice();
  if (!active && player.walking) {
    const phase=player.walk*1.17;
    hero[1]-=Math.abs(Math.sin(phase))*2.5;
    hero[6]-=Math.max(0,Math.sin(phase))*5;
    hero[5]-=Math.cos(phase)*5;
    foe[1]+=Math.sin(phase+0.8)*2;
    foe[3]=0.1*Math.sin(phase+0.4);
  }
  const pull=1-easeA2(g.age/0.11);
  foe[0]+=pull*(clamp((g.fromX-player.x)*player.dir,40,80)-60);
  foe[1]-=pull*6;foe[2]+=pull*0.17;
  return {hero,foe,t};
}
function launch21(f,a) {
  const n=a.t*60, at=action21.toss;
  if (n<at.release-1e-6) {
    const [x,y]=a.cast||a.sweep?streetTurn.hoist(a,n):curve21(hoist22,n);
    f.x=clamp(a.pivot+a.d*(n<3.5?x:n<5.5?x+23:x),20,scene.width-20);
    const liftedY=a.axisY?a.originY:a.y-(a.street71&&!a.back?0:8);
    f.y=mix(a.y,liftedY,easeA2(n/at.release));
    f.z=Math.max(0,-(n<5.5?77:49)-y);
    return false;
  }
  if(!a.free) {
    a.free=true;
    cue23('throw',.38,a.back?.95:1.08);
    noiseLayer(0.155,1380,0.26,0,'highpass');
    tone(248,0.17,'triangle',0.17,58);
    dust(a.pivot,a.y,a.d,'#e1ba7d',6);
  }
  const t=phaseA2(n,at.release,at.impact);
  // Keep the A2.1 arc for bystander collisions. The new atlas registers to
  // the shoulders at release and then settles onto the flight origin.
  const x0=a.pivot-a.d*3;
  const peak=a.back?39:45;
  // A fast exit from the shoulder and a gravity arc. No braking before impact.
  f.x=mix(x0,a.endX,t)+a.d*(a.back?8:0)*Math.sin(Math.PI*t);
  f.y=mix(a.y-(a.street71&&!a.back?0:8),a.endY,t);
  f.z=mix(64,a.wall?(a.back?58:40):0,t)+4*t*(1-t)*peak;
  if(a.axisY)streetScenery.arc(f,a,t);
  if(a.stall71)f.z-=43*t*t;
  a.q=t;
  return true;
}
function focus21(f) {
  const inGrip=grappleState.grip?.f===f;
  if (!inGrip && !f.crater) return;
  const count=inGrip?grappleState.grip.count:4;
  const side=inGrip?player.dir:f.crater.dir;
  const height=inGrip?[0,54,59,66][count]:f.crater.contactZ;
  const x=inGrip?player.x+side*[0,58,43,45][count]:f.x;
  grappleState.pops.push({x,y:f.y,z:height,t:0,count,d:side});
  if (!inGrip) return;
  const hit=grabArts21[count];
  clinchSound23(count);
  freeze=Math.max(freeze,(hit.stop-0.1)/60);
  shake=Math.max(shake,[0,2,4.4,4.8][count]);
  kickCam(side,[0,2.4,4.6,5.1][count],0.13);
  noiseLayer(0.078,count===2?720:1270,0.2);
  tone([0,151,108,124][count],0.19,'sine',0.33,32);
  if(count===2) {
    noiseLayer(0.055,2630,0.10,0.04,'highpass');
    dust(player.x-side*19,player.y,side,'#cfb397',5);
  }
  if(count===3) {
    dust(f.x,f.y,-side,'#c9aa78',5);
    noiseLayer(.085,640,.14,.065);
  }
}
function tickRecoil21(f,dt) {
  if(f.reacting) {
    f.reacting.t+=dt;
    if(f.reacting.t>f.reacting.life || f.a || f.held || f.flight || f.embed) f.reacting=null;
  }
  if(f.exit21) {
    const r=f.exit21;
    r.t+=dt;
    if(r.t>=0.65 || (f.z<=0 && r.t>0.3)) f.exit21=null;
  }
}
function bruise21(f,a,dir,knock) {
  if(f.dying || f.hp<=0 || f.boss || f.held || f.embed || f.flight) return;
  const k=a?.kind||'';
  const reaction=k==='launch'||k==='forge' ? 'rise' :
    knock || a?.ranged || k==='spin' ? 'sweep' :
    a?.leg ? 'kick':k==='jab2'?'gut':'face';
  f.reacting={t:0,kind:reaction,d:dir||player.dir,life:knock?0.34:0.23};
}
