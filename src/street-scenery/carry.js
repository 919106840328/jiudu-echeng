// The last non-zero movement vector lives on the grip or crate. It cannot
// leak through a release, a new grab, or a switch to another round.
const streetCarry=(()=>{
  function steer(load){
    const v=grappleState.vector();
    if(v.x||v.y){
      load.faceY=v.y;
      load.slant=!!(v.x&&v.y);
    }
  }
  // A reversal draws the load across the waist in five simulation steps.
  // player.dir stays available immediately to attacks and school counters.
  function swivel(load,target,dt){
    const from=load.side??target;
    load.side=from+clamp(target-from,-24*dt,24*dt);
  }
  function drag(g,position,dt){
    // Close the distance for two frames going into (or out of) the
    // original paired jab, knee and elbow. Their contact keys stay intact.
    const blend=g.beat?easeA2(Math.min(stepTime21(g),g.beat*60)/2.5):0;
    const via=g.faceY||1;
    if(!g.beat)steer(g);
    if(blend===1)g.side=player.dir;
    else swivel(g,player.dir,dt);
    if(!g.swing)g.via=g.faceY||via;
    g.swing=1-abs(g.side);
    g.pivot=!!(g.faceY||g.swing)&&blend<1;
    if(!g.pivot)return;
    const dy=mix((g.faceY||0)*17,g.via*26,g.swing)*(1-blend);
    g.offsetY=clamp(player.y+dy,scene.min,502)-player.y;
    const reach=g.faceY?mix(g.slant?57:47,position[0],blend):position[0];
    position[0]=reach*g.side*player.dir;
    g.gripX=reach*abs(g.side)-27;
  }

  const part=(...args)=>streetTurn.part(...args);
  // Individual shoe and trouser cuts pivot at the hip under the coat hem.
  // Each half stride follows stride23's contact sound, including on a sprint.
  function gait(load){
    const phase=Math.PI*(load.travel+24)/36;
    const shift=load.moving?Math.cos(phase):0;
    const rise=load.moving?Math.sin(phase):0;
    return {shift,rise,bob:-1.6*rise*rise,sway:1.75*shift};
  }
  function feet(back,step){
    for(const d of [-1,1]){
      const lead=d*step.shift,lift=Math.max(0,d*step.rise);
      const hip=back?39:38;
      c.save();c.translate(d*11,-hip);
      c.rotate(d*(.14*lift-.055*lead));
      c.scale(1,1+(.09*lead-.18*lift));
      if(back){
        const left=d<0;
        part('bridge',left?[590,802,153,202]:[737,802,149,202],
          left?703:795,832,0,0,.24);
      }else{
        const left=d<0;
        part('hero',left?[69,192,87,108]:[155,192,83,108],
          left?131:186,198,0,0,.4);
      }
      c.restore();
    }
  }
  function backTorso(boxSide){
    // Leave one fist in guard while dragging a person. With a crate, reach
    // around its edges and extend the outer arm further on a diagonal.
    if(boxSide==null){
      part('hero',[84,97,60,75],120,113,-12,-72,.38,.18,
        [84,97,139,97,141,136,144,170,84,170]);
    }else for(const d of [-1,1]){
      const dx=boxSide*d;
      c.save();c.scale(d,1);
      streetTurn.sleeve(-12,-71,.217-dx*.16,-2.46-dx*1.35);
      c.restore();
    }
    part('bridge',[548,550,298,305],749,994,0,0,.24,0,
      [548,552,648,552,641,605,685,597,707,583,710,559,746,565,768,582,776,602,
        781,621,781,644,817,668,828,714,808,746,798,765,845,830,794,822,
        759,844,713,841,674,825,645,839,664,784,682,749,652,695,548,722]);
  }
  function body(back,slant,step,boxSide=null){
    const paired=boxSide==null;
    feet(back,step);
    c.save();c.translate(step.sway,step.bob);
    if(back)backTorso(boxSide);
    else{
      part('hero',[77,87,162,140],159,293,0,0,.4,0,
        [paired?77:111,109,137,90,175,97,184,112,181,137,177,154,177,166,199,210,
          175,218,170,199,163,227,147,227,144,198,132,219,92,205,paired?85:121,162]);
      streetTurn.gaze(-87,slant);
    }
    c.restore();
  }
  function grasp(x,y){
    // Thumb and knuckles register to the captive's brow, not to the ground.
    const angle=clamp(Math.atan2(y+71,x-9),-.5,.93);
    part('hold23',[201,97,137,71],302,126,x,y,.245,angle,
      [201,138,223,119,270,115,290,97,338,97,338,158,285,158,265,151,213,167]);
  }
  function pair(g){
    const back=(g.swing?g.via:g.faceY)<0,step=gait(g),{target,struggle,headX}=clinchPose23(g);
    const x=g.gripX+step.sway+clamp(headX-41,-3,3),y=g.offsetY;
    c.save();c.scale((sign(g.side)||player.dir)*player.dir,1);
    if(!back)body(false,g.slant,step);
    key22(struggle?'drag23':'hurt23',target,x,y,target[6],0,g.f);
    if(back)body(true,g.slant,step);
    const brow=g.f.rank==='elite'?74:g.f.kind==='stick'?65:66;
    if(x<0)c.scale(-1,1);
    grasp(abs(x)+3,y-brow+step.bob);
    c.restore();
  }

  // While already turned, enter the lift from the walking guard rather than
  // flashing the old side view for the first five frames.
  function windup(p,t,carried){
    if(!carried)return false;
    const flight=carried.flight,n=flight.t*60;
    if(flight.sweep&&n<3.5){
      const [x,y,angle]=streetTurn.hoist(flight,n);
      const back=flight.sweep.via<0,step=gait({travel:0});
      c.save();c.scale(sign(x)||1,1);
      if(!back)body(false,true,step);
      foe22(carried,0,abs(x),y,angle);
      if(back)body(true,true,step);
      const head=abs(x)-28;
      if(head<0)c.scale(-1,1);
      grasp(abs(head),y-62);
      c.restore();return true;
    }
    const a=p.gripCast;
    if(!a?.walkingStart||t>=6)return false;
    const back=a.dy<0,step=gait({travel:0});
    const [x,y,angle]=streetTurn.hoist(carried.flight,t);
    if(!back)body(false,a.dx,step);
    foe22(carried,t<4?0:1,x,y,angle);
    if(back)body(true,a.dx,step);
    grasp(t<4?x-28:x,t<4?y-62:y);
    return true;
  }

  function box(b,paint,shoulder){
    const back=b.faceY<0,step=gait(b),a=b.action;
    const t=a?.started?clamp((live-a.at)/a.wind,0,1):0;
    const lower=a?.kind==='lower'?easeA2(t):0;
    const smash=a?.kind==='smash';
    const rise=smash?easeA2((t-.12)/.5):a?.kind==='hurl'?easeA2(t*2):0;
    const base=back?25:15;
    const side=clamp(b.side*player.dir,-.46,.46);
    const x=side*66+step.sway;
    const floor=clamp(player.y+b.faceY*22,scene.min,502);
    // The box bottom meets the flight origin at release. The depth
    // component shortens on diagonals just as it does in streetCargo.fly.
    const h=smash?curve21([[0,base],[.12,base-4],[.46,63],[.68,101],[.78,102],
      [1,58-18*a.dy/Math.hypot(a.dx,a.dy)]],t)[0]:
      rise===1?curve21(shoulder,action21.toss.release*t)[1]:
      mix(mix(base,76,rise)-step.bob,(player.y-floor)/depth(player.y),lower);
    if(!back){
      if(smash&&t>.89)streetTurn.front(14,b.slant);
      else if(rise>.45)streetTurn.front(smash&&t>.53?10:8,b.slant);
      else body(false,b.slant,step,side);
    }
    c.save();c.translate(x,-h);
    const size=mix(mix(back?.94:.89,1,rise),depth(floor)/depth(player.y),lower);
    c.scale(player.dir*size,size);paint(b);c.restore();
    if(back){
      if(smash&&rise===1){
        if(t<.88)link22(4);
        else hero22(6);
      }else if(rise===1)turn22(player);
      else if(rise>.45)hero22(6);
      else body(true,b.slant,step,clamp(side,-.28,.28));
    }
    if(!back&&rise<.9&&lower<.8)for(const d of [-1,1]){
      c.save();c.translate(x,-h);c.scale(d,1);
      part('hero',[85,131,58,39],128,154,-26,-21,.38,.41,
        [85,137,103,133,122,142,143,139,143,164,92,170]);
      c.restore();
    }
  }
  // This is a follow-through, never an input lock. A new action, hit
  // or change of direction wins immediately. The pose ends on landing.
  function follow(p){
    if(p.a||p.stun>0||p.toss>0||p.z||grappleState.grip)return false;
    const a=boxes.find(b=>b.flight?.by===p.id&&b.flight.kind==='smash'&&b.flight.dy)?.flight;
    if(!a)return false;
    const v=grappleState.vector();
    if(p.walking&&(sign(a.dy)!==v.y||sign(a.dx)!==v.x))return false;
    c.save();c.scale(a.dir,1);
    if(a.dy>0)streetTurn.front(a.age<.06?14:16,a.dx);
    else if(a.age<.06)hero22(6);
    else body(true,a.dx,gait({travel:0}),0);
    c.restore();return true;
  }
  return {steer,swivel,drag,pair,windup,box,follow};
})();
