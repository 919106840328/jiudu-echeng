// A prop exists in exactly one place: ground, hands, flight or wreckage.
// Only the table also owns the old stall collision, while standing.
const furniture71=(()=>{
  const spec={
    chair:{name:'木椅',life:3,reach:98,r:23,h:33,wind:.14,damage:18,throw:26},
    bench:{name:'长凳',life:3,reach:118,r:36,h:18,wind:.16,damage:21,throw:29},
    table:{name:'面桌',life:2,reach:134,r:54,h:30,wind:.22,damage:26,throw:36},
    leg:{name:'断桌腿',life:4,reach:93,r:27,h:6,wind:.11,damage:14,throw:19}
  };
  const state=()=>streetStall.state;
  const item=(kind,x,y,angle=0)=>({kind,x,y,angle,life:spec[kind].life});
  const wear=o=>!o||o.life===spec[o.kind].life?0:o.life===1?2:1;
  // Use one physical record through blocks, theft, drops and throws.
  function spend(o,x,y,d){
    o.life--;
    if(o.life===1){
      cue23('chips',.34,1.23);
      stallArt71.impact('chip',x,y,d);
    }
    return o.life===0;
  }
  function reset(s){
    Object.assign(table71,{x:376,y:382});
    s.carry=null;s.thrown=[];s.tableAway=false;
    s.props=[item('table',table71.x,table71.y),item('chair',528,399),item('bench',723,417)];
  }
  function nearby(){
    const s=state(),p=player;
    if(s.carry||grappleState.grip||p.z>0||p.stun>0)return;
    let nearest,dist=Infinity;
    for(const o of s.props){
      const dx=o.x-p.x,dy=abs(o.y-p.y);
      if(dy>34||abs(dx)>spec[o.kind].r+55||dx*p.dir< -spec[o.kind].r-8)continue;
      // When backed into a chair, reach for the seat just kicked out of
      // the opponent's hands. A turn still selects the chair at our heels.
      const score=abs(dx)+dy*1.6+(dx*p.dir< -2?36:0);
      if(score<dist){nearest=o;dist=score}
    }
    return nearest;
  }
  function begin(p,o,mode,wind,dur){
    p.a={kind:'grab',prop71:mode,o,dir:p.dir,t:0,wind,dur,rate:1,hit:new Set(),falls:new Set()};
    p.combo=0;
  }
  function take(p){
    const s=state(),o=nearby();
    if(!o)return false;
    s.props.splice(s.props.indexOf(o),1);
    if(o.kind==='table'){
      s.tableAway=true;stallArt71.impact('spill',o.x,o.y,p.dir);
      tone(1210,.12,'sine',.083,776,.11);
    }
    s.carry=o;begin(p,o,'lift',.1,o.kind==='table'?.27:.18);
    s.hold71={f:{kind:'paper'},fromX:p.x,age:1,beat:0,rest:0,travel:0,x:p.x,y:p.y};
    streetStall.event('lift',o);cue23('cloth',.43,.83);cue23('wood',.25,1.08);
    return true;
  }
  function key(k){
    if(!state().carry)return false;
    if(k!=='KeyL'&&moves.length<2)moves.push({k,t:clock,dir:grappleState.vector(),prop71:true});
    down[k]=false;
    return true;
  }
  function act(p,m){
    const o=state().carry;
    if(!o||!['KeyJ','KeyK','Space'].includes(m.k))return true;
    if(p.a)return false;
    const def=spec[o.kind],throwing=m.k==='KeyK';
    p.dir=m.dir?.x||p.dir;
    down[m.k]=false;
    if(m.k==='Space'){drop(p);return true}
    const wind=def.wind+(throwing?.035:0);
    begin(p,o,throwing?'throw':'smash',wind,wind+(throwing?.22:.24));
    cue23('swing',.31,o.kind==='table'?.65:.91);
    return true;
  }
  function drop(p){
    const s=state(),o=s.carry;
    if(!o)return;
    s.carry=null;
    o.x=clamp(p.x+38*p.dir,48,scene.width-48);o.y=p.y;o.angle=0;
    s.props.push(o);
    if(o.kind==='table'){s.tableAway=false;Object.assign(table71,{x:o.x,y:o.y})}
    streetStall.event('put',o);cue23('wood',.33,.89);
  }
  function splinter(d){
    const s=state();
    s.props=s.props.filter(o=>o.kind!=='table');
    s.props.push(item('leg',clamp(table71.x-d*41,40,scene.width-40),Math.min(502,table71.y+13),-.23));
  }
  function smash(o,x,y,d){
    const s=state();
    o.x=clamp(x,30,scene.width-30);o.y=y;
    if(o.kind==='table'){
      s.tableAway=false;
      Object.assign(table71,{x:o.x,y:o.y});
      streetStall.collapse(o,d);
    }else{
      stallArt71.impact('shards',o.x,y,d);cue23('splinter',.49,1.13);
      streetStall.event('snap',o);
    }
  }
  function injury(p,from,car){
    const o=state().carry;
    if(!o)return false;
    if(!car&&o.kind==='bench'&&!p.a&&(from-p.x)*p.dir>0){
      p.guard=.28;cue23('wood',.54,.79);burst(p.x+38*p.dir,p.y-65,'#efc787',8,128);
      if(spend(o,p.x+40*p.dir,p.y,p.dir)){state().carry=null;smash(o,p.x+40*p.dir,p.y,p.dir)}
      return true;
    }
    drop(p);moves=[];return false;
  }
  function strike(a,x,y,z,air){
    const o=a.o,d=a.dir,m=spec[o.kind];
    let landed=false;
    for(const f of foes){
      if(f.dying||f.held||f.flight||f.embed||a.hit.has(f.id)||abs(f.y-y)>34)continue;
      const dx=(f.x-x)*d;
      if(air?(abs(dx)>m.r+18||abs(f.z+53-z)>m.h+43):(dx< -9||dx>m.reach||f.z>72))continue;
      a.hit.add(f.id);landed=true;
      hurtF(f,air?m.throw:m.damage,a,air?331:211,air?175:98,air||o.kind==='table',d);
      streetStall.event(air?'thrownHit':'swingHit',f,o.kind);
    }
    if(landed){
      cue23('wood',.56,.84);freeze=Math.max(freeze,o.kind==='table'?.105:.066);
      if(!softMotion)kickCam(d,o.kind==='table'?6:4,.13);
    }
    return landed;
  }
  function move(p,a,dt){
    a.t+=dt;
    const o=a.o,m=spec[o.kind],s=state();
    if(a.prop71!=='lift'&&!a.sent&&a.t>=a.wind){
      a.sent=true;
      if(a.prop71==='throw'){
        // A single released object can clip two enemies but never hit either twice.
        s.carry=null;
        const body={x:p.x+42*a.dir,y:p.y,z:78,vz:99,vx:a.dir*(o.kind==='table'?412:531),angle:-.79*a.dir,a};
        s.thrown.push(body);streetStall.event('throw',body);cue23('throw',.51,.85);
      }else{
        const hit=strike(a,p.x,p.y,0,false);
        const car=wreck71.melee(a,p.x,p.y,m.reach,o.kind==='table'?3:2);
        if((hit||car)&&spend(o,p.x+(m.reach-29)*a.dir,p.y,a.dir)){
          s.carry=null;smash(o,p.x+(m.reach-29)*a.dir,p.y,a.dir);
        }
      }
    }
    if(a.t>=a.dur){
      if(a.prop71==='smash')reward(a);
      p.a=null;
    }
  }
  function tick(dt){
    const s=state();
    if(s.carry){
      const g=s.hold71;
      if(!player.a)stride23(g,player.x-g.x,player.y-g.y);
      g.x=player.x;g.y=player.y;
    }
    for(let i=s.thrown.length-1;i>=0;i--){
      const b=s.thrown[i],a=b.a,m=spec[a.o.kind];
      b.x+=b.vx*dt;b.vz-=935*dt;b.z+=b.vz*dt;
      b.angle+=a.dir*dt*(a.o.kind==='table'?5:10);
      const hit=strike(a,b.x,b.y,b.z,true);
      if(hit)b.vx*=.79;
      const car=wreck71.projectile(b,m.r);
      if(car||b.z<=m.h||b.x<25||b.x>scene.width-25||(hit&&a.o.kind==='table')){
        s.thrown.splice(i,1);reward(a);smash(a.o,b.x,b.y,a.dir);
      }
    }
  }
  function scenery(stack){
    for(const o of state().props){
      if(o.kind==='table')continue;
      stack.push([o.y-14,()=>{
        const x=proj(o.x,o.y),y=sightY(o.y),m=spec[o.kind];
        shadow(x,y,m.r,6,.45);
        stallArt71.prop(o.kind,x,y-m.h,o.angle,wear(o));
      }]);
    }
    for(const b of state().thrown)stack.push([b.y+3,()=>{
      const x=proj(b.x,b.y),y=sightY(b.y);
      shadow(x,y,spec[b.a.o.kind].r,6,.25);
      stallArt71.prop(b.a.o.kind,x,y-b.z,b.angle,wear(b.a.o));
    }]);
  }
  // Paint the prop about a real grip point, then put the fingers back in
  // front of its rim. The near rim and seat back share the head-grab socket.
  const sockets={table:[32,21],bench:[14,11],chair:[6,27],leg:[18,1]};
  const palmY=[-75,-75,-71,-70,-75,-80,-73,-62,-73,-75,-72,-74,-74,-73,-72,-69,-44,-29];
  function grip(o,x,y,angle,paint,lift,release=0){
    const [rim,v]=sockets[o.kind],cs=Math.cos(angle),sn=Math.sin(angle);
    const u=mix(rim,o.kind==='leg'?15:0,release);
    let X=x+cs*u-sn*v,Y=y+sn*u+cs*v;
    if(lift){
      X=mix((o.x-player.x)*player.dir,X,lift.q);
      Y=mix(o.y-player.y-spec[o.kind].h,Y,lift.q);
      angle=mix(o.angle*player.dir,angle,lift.q);
    }
    stallArt71.prop(o.kind,X,Y,angle,wear(o));
    c.save();c.beginPath();c.ellipse(x-2,y,10,9,0,0,TAU);c.clip();paint();c.restore();
  }
  function pose(p){
    if(p!==player)return scuffle71.pose(p);
    if(p.stun>0)return false;
    const a=p.a,o=state().carry;
    if(!o&&!a?.prop71)return false;
    c.save();c.scale(p.dir,1);
    const mode=a?.prop71,heavy=o?.kind==='table';
    let {frame,offset}=clinchPose23(state().hold71);
    let angle=heavy?-.14:o?.kind==='leg'?-.79:-.29,lift;
    if(mode==='lift'){
      const q=clamp(a.t/a.dur,0,1);
      frame=o.kind==='chair'?(q<.54?7:q<.77?6:0):q<.21?17:q<.46?16:q<.67?7:q<.83?6:0;
      offset=mix(clamp((o.x-p.x)*p.dir-67,-21,6),0,easeA2(q));
      lift={q:easeA2(q*1.52)};
    }else if(mode){
      const t=a.t/a.wind,r=a.t-a.wind;
      const wind=easeA2(t/.66),hit=easeA2((t-.58)/.42),recover=easeA2((r-.055)/.165);
      if(mode==='throw'){
        if(!a.sent){
          frame=t<.37?4:5;offset=-7*wind;
          angle=mix(mix(angle,-1.17,wind),-.71,hit);
        }else{
          if(r<.113)hero22(7,4);else link22(5);
          c.restore();return true;
        }
      }else{
        frame=t<.27?4:t<.65?5:r<.058?15:r<.119?16:r<.163?7:r<.19?6:0;
        offset=mix(-6*wind,7,hit)*(1-recover);
        const contact=o?.kind==='chair'?-.44:o?.kind==='leg'?.39:.12;
        angle=mix(mix(angle,-1.25,wind),contact,hit)*(1-recover)+angle*recover;
        if(!softMotion&&t>.6&&r<.098)
          ribbon(12,-54,heavy?102:82,-1.8+hit*1.85,1.31,5,.88,'#ffdea2');
      }
    }
    const paint=()=>paintHold23(frame,offset);
    paint();
    if(o){
      const k=frame>=12?elbow23[frame-12]:hold23[frame];
      grip(o,(k[7]-k[4])*k[6]+offset,palmY[frame],angle,paint,lift,mode==='throw'?easeA2(a.t/a.wind):0);
    }
    c.restore();return true;
  }
  return {reset,take,key,act,move,tick,pose,injury,scenery,splinter,drop,grip,smash,spend,wear};
})();
