// A box is either on the ground, held by exactly one fighter, in free
// flight, or broken. Food and loose rollers exist only during this visit.
const streetCargo=(()=>{
  const state=()=>streetScenery.state;
  const loose=b=>!b.broken&&!b.carrier&&!b.flight;
  const distance=(f,b)=>Math.hypot(f.x-b.x,(f.y-b.y)*1.4);
  const liftTime=17/60,raidTime=22/60,lowerTime=16/60;
  const toss=action21.toss;
  const walkRate=b=>b.action||live+1e-6<b.at+liftTime?0:.62;
  const pickable=(f,dir=f.dir)=>boxes.filter(b=>loose(b)&&(b.x-f.x)*dir>=-12&&abs(f.x-b.x)<=78&&abs(f.y-b.y)<=36)
    .sort((a,b)=>distance(f,a)-distance(f,b))[0];
  // Decorate the three platforms created by buildDoors. Preserve their
  // identities and positions for the cloud clogs and the adventure camera.
  function setup(){
    boxes.forEach((b,i)=>Object.assign(b,{type:['wood','food','junk'][i]||'wood',
      start:b.x,d:b.x<scene.width/2?-1:1,owner:null,broken:false,carrier:null,flight:null}));
  }
  const eligible=f=>['paper','stick','shade'].includes(f.kind)&&!f.boss&&!f.spar&&!f.schoolDummy&&!f.rank&&!f.dying&&!f.gone;
  function assign(f){
    if(!eligible(f)||boxes.some(b=>b.owner===f.id))return;
    const b=boxes.filter(b=>b.type!=='wood'&&loose(b)&&b.owner==null&&!b.readyAt)
      .sort((a,b)=>distance(f,a)-distance(f,b))[0];
    if(b)b.owner=f.id;
  }
  function tryLift(p,face){
    if(p.a||p.toss>0||p.stand||p.z||p.stun>0||grappleState.grip||moves.length)return false;
    p.dir=face;
    const b=pickable(p);
    if(!b||targetA())return false;
    adventureGrip.school.cancel();
    lift(p,b);
    return true;
  }
  function lift(f,b){
    if(!loose(b)||player.stand===b||f.cargo)return;
    if(f!==player)f.dir=sign(b.x-f.x)||f.dir;
    f.cargo=b;b.carrier=f.id;b.at=live;b.face=f.dir;b.gripped=false;b.action=null;b.pushing=false;
    f.walking=false;
    if(f===player)Object.assign(b,{travel:0,faceY:0,slant:false,side:f.dir,lastX:f.x,lastY:f.y});
    cue23('cloth',.35,.86);
  }
  function release(f){
    const b=f.cargo;
    f.cargo=null;b.carrier=null;b.action=null;
    return b;
  }
  function drop(f){
    const b=release(f);
    if(b.gripped){
      const dy=f===player?b.faceY:0;
      b.x=b.start=clamp(f.x+f.dir*(dy?(b.slant?19:0):57),44,scene.width-44);
      b.y=clamp(f.y+dy*22,scene.min,502);
    }
    b.owner=null;b.readyAt=live+.75;f.raidAfter=live+1.3;
    cue23('wood',.48,.67);dust(b.x,b.y,f.dir,'#c7c1ab',5);
  }
  function commit(f,kind){
    const b=f.cargo;
    // Snapshot the same input as queueGrip. Facing is independent of depth.
    const hero=f===player,v=hero?grappleState.vector():{x:f.dir,y:0};
    if(hero&&kind!=='lower'&&!v.x&&!v.y&&b.faceY){
      v.y=b.faceY;v.x=b.slant?f.dir:0;
    }
    const dir=v.x||f.dir,dy=kind==='lower'?0:v.y,dx=dy?v.x:dir;
    const wind=kind==='lower'?lowerTime:hero?(kind==='smash'?.26:toss.release/60):.74;
    const at=Math.max(live,b.at+(hero?liftTime:raidTime));
    b.action={kind,dir,dx,dy,at,wind,until:at+wind};
  }
  function key(k){
    const b=player.cargo;
    if(!b||!['KeyJ','KeyK','KeyL','Space'].includes(k))return false;
    if(!b.action)commit(player,k==='KeyJ'?'smash':k==='KeyK'?'hurl':'lower');
    return true;
  }
  function launch(f){
    const a=f.cargo.action,d=a.dir;
  if(f===player&&!a.dy&&!f.cargo.faceY)f.afterBox10={at:live,dir:d,smash:a.kind==='smash'};
    const b=release(f);
    const shot=b.flight={dir:d,by:f.id,tier:f.streetTier||0,kind:a.kind,age:0,z:58,hit:new Set(),falls:new Set(),indirect:true};
    if(f===player){
      // Capture the same origin and unit direction for both J and K.
      const len=Math.hypot(a.dx,a.dy);
      Object.assign(shot,{originX:f.x,originY:f.y,dx:a.dx/len,dy:a.dy/len});
    }
    if(f===player&&a.kind==='hurl'){
      // Reuse the shoulder release, low horizontal throw and overhand arc.
      // W/S alone have no horizontal component, even at the edge of the lane.
      Object.assign(shot,{t:toss.release/60,d:a.dx,back:!a.dx,attack:{branch:1},
        pivot:f.x+a.dx*20,y:f.y+8,
        endX:clamp(f.x+310*shot.dx,30,scene.width-30),endY:clamp(f.y+125*shot.dy,scene.min,502)});
    }else{
      if(!a.dy){
        b.x=b.start=clamp(f.x+30*d,30,scene.width-30);b.y=f.y;
      }
      cue23('throw',.5,a.kind==='smash'?.78:1.04);
    }
    f.raidAfter=live+2;f.cd=Math.max(f.cd,.86);
  }
  function fly(b,dt){
    const a=b.flight,smash=a.kind==='smash',hero=a.by===player.id;
    const thrown=hero&&!smash;
    let t;
    if(thrown){
      if(a.free){a.age+=dt;a.t+=dt*(a.back?1:1.38)}
      launch21(b,a);
      t=a.q;
      // The bottom clears the palms and settles onto the same flight arc.
      a.z=b.z+(a.dy?36:46)*(1-t)**4;
    }else{
      a.age+=dt;
      t=clamp(a.age/(smash?.13:.69),0,1);
      if(a.dy){
        b.x=clamp(a.originX+(24+39*t)*a.dx,30,scene.width-30);
        b.y=clamp(a.originY+(18+34*t)*a.dy,scene.min,502);
      }else b.x+=a.dir*dt*(smash?251:a.landAt?295:489);
      a.z=(58*(1-t*t)+(smash?0:26*t*(1-t)))*(a.landAt?clamp((a.landAt-live)/.24,0,1):1);
    }
    b.start=b.x;
    for(const f of hero?foes:[player]){
      if(f.dying||f.held||f.embed||f.flight||a.hit.has(f.id)||abs(f.y-b.y)>(smash?39:28)||
        abs(f.x-b.x)>(smash?52:41)||f.z>a.z+55||f.z+91<a.z)continue;
      if(!hero&&f.guard>0)continue;
      if(hero&&(f.x-a.originX)*a.dx+(f.y-a.originY)*a.dy<0)continue;
      if(!hero&&!smash&&!a.landAt)a.landAt=live+.24;
      a.hit.add(f.id);
      if(hero){
        hurtF(f,smash?36:28,a,(smash?307:364)*abs(a.dx),smash?282:210,true,a.dir);
        f.laneVy=(smash?195:230)*a.dy;
      }else{
        hurtP(smash?16:12,b.x-a.dir*48,false,a.tier);
      }
      cue23('wood',.42,1.15);
      if(mode!=='play')return;
      // Only a solid box carries through the first opponent.
      if(thrown&&b.type!=='wood'){t=1;break}
    }
    if(t>=1-1e-6||live>=a.landAt||b.x<30||b.x>scene.width-30){
      if(thrown){
        cue23('slam',.55,.94);freeze=Math.max(freeze,.07);kickCam(a.dx,4,.12);
      }
      b.x=clamp(b.x,30,scene.width-30);
      shatter(b,a.dir,a.kind);
    }
  }

  function walk(f,x,y,dt,speed){
    const dx=x-f.x,dy=y-f.y,r=Math.max(1,Math.hypot(dx,dy/.77)/(dt*speed));
    f.x+=dx/r;f.y+=dy/r;f.dir=sign(dx)||f.dir;f.walking=true;f.walk+=dt*10;
  }
  function raider(f,p,dt){
    const b=f.cargo;
    physics(f,dt);
    if(b.action||live-b.at<raidTime)return;
    const dx=p.x-f.x;
    f.dir=sign(dx)||f.dir;
    if(abs(dx)>303||abs(p.y-f.y)>13){
      walk(f,abs(dx)>303?p.x-220*f.dir:f.x,p.y,dt,92);return;
    }
    // Do not stack two locked warning lanes on top of one another.
    if(foes.some(g=>g!==f&&g.cargo?.action))return;
    commit(f,abs(dx)<100?'smash':'hurl');
  }
  function step(f,p,dt){
    if(!eligible(f))return enemy(f,p,dt);
    if(f.cargo)return raider(f,p,dt);
    const busy=f.held||f.flight||f.embed||f.dying||f.a||f.knock>0||f.stun>0||f.z>0||f.returnLane>0;
    const close=abs(p.x-f.x)<125&&abs(p.y-f.y)<56;
    const own=boxes.find(b=>b.owner===f.id&&loose(b));
    if(own)own.pushing=false;
    if(!busy&&!close&&(!own||p.stand!==own)){
      const snack=state().supplies.find(o=>!o.taken&&live>o.at+.6&&distance(f,o)<232&&
        (o.kind==='milk'||f.hp<f.max));
      if(snack){
        physics(f,dt);walk(f,snack.x,snack.y,dt,94);return;
      }
      const b=own||boxes.filter(b=>loose(b)&&b!==p.stand&&!foes.some(g=>g.id===b.owner&&!g.dying)&&!(b.readyAt>live)&&distance(f,b)<265)
        .sort((a,b)=>distance(f,a)-distance(f,b))[0];
      if(b&&!(f.raidAfter>live)){
        physics(f,dt);
        const dir=sign(b.x-f.x)||b.d;
        const x=clamp(b.x-58*dir,26,scene.width-26);
        if(abs(x-f.x)>2||abs(b.y-f.y)>2){
          if(!own&&abs(b.x-f.x)<=63&&abs(b.y-f.y)<20)lift(f,b);
          else walk(f,x,b.y,dt,91);
        }else if(own&&abs(b.x-b.start)<32){
          f.dir=dir;b.pushing=true;f.walking=true;f.walk+=dt*10;
          const before=abs(b.x-b.start),shift=dt*(34+12*Math.sin(f.walk));
          const next=clamp(b.x+shift*dir,44,scene.width-44);
          f.x+=next-b.x;b.x=next;
          if(next===44||next===scene.width-44){lift(f,b);return}
          if(Math.floor(before/20)!==Math.floor((before+shift)/20)){
            cue23('wood',.21,.65);dust(b.x-34*dir,b.y,dir,'#a8cdcb',4);
          }
        }else lift(f,b);
        return;
      }
    }
    // Avoid a second wind-up on top of the locked throw warning.
    if(!busy&&foes.some(g=>g!==f&&g.cargo))f.cd=Math.max(f.cd,.33);
    const vx=f.vx;
    const driven=!f.held&&!f.flight&&!f.embed&&!f.dying&&f.stun>0&&abs(vx)>65;
    enemy(f,p,dt);
    if(driven&&impact(f,sign(vx),'knockBox'))rebound(f,sign(vx));
  }
  function contact(f,a){
    // A wall pin clears the crates. An open-lane overhead throw can strike
    // either row on descent, only after the body clears the thrower's hands.
    if(!streetScenery.dock()||!boxes.length||!a.free||(a.back&&(!a.axisY||a.wall)))return false;
    if(!impact(f,a.d,'throwBox',a.axisY))return false;
    a.wall=a.attack.wall='';a.follow=false;
    return true;
  }
  function impact(f,d,kind,axisY){
    if(f.z>53)return false;
    const b=boxes.find(b=>loose(b)&&(axisY?
      abs(f.x-b.x)<=41&&abs(b.y-f.y)<=30&&(b.y-f.flight.originY)*axisY>=0:
      abs(f.y-b.y)<=30&&(b.x-f.x)*d>=-12&&(b.x-f.x)*d<=48));
    if(!b)return false;
    shatter(b,d,kind);
    return true;
  }
  function shatter(b,d,kind){
    if(b.broken)return;
    if(player.stand===b){player.stand=null;player.vz=0}
    b.splitZ=b.flight?.z||0;
    b.broken=true;b.pushing=false;b.hitBy=kind;b.hitAt=live;b.dir=d;b.flight=null;
    if(b.type==='food'){
      for(const side of [-1,1])state().supplies.push({kind:side<0?'noodles':'milk',at:live,z:b.splitZ,
        x:clamp(b.x+side*47,36,scene.width-36),y:clamp(b.y+side*13,scene.min,498),taken:null});
    }
    if(b.type==='junk')state().spills.push({x:b.x,y:b.y,z:b.splitZ,at:live,hit:new Set()});
    cue23('wood',.68,.78);cue23('wood',.42,1.26,.066);
    dust(b.x,b.y,d,'#add5d0',11);
    for(let i=0;i<(softMotion?5:15);i++){
      grappleState.debris.push({x:b.x+(i%5-2)*12,y:b.y,z:b.splitZ+29+i%4*6,
        vx:d*(27+i*13)*Math.cos(i*1.9),vy:i%4*14-17,vz:136+i%7*29,
        angle:i,spin:i-8,wood:true,size:2+i%5,life:.84,bounced:false});
    }
  }
  function rebound(f,d,axisY){
    // Reuse the damage and chain credit of the attack that reached the box.
    // Bounce inwards into reach for a follow-up, with no second hit to pay.
    f.vx=axisY?0:-d*327;f.laneVy=axisY?-210*axisY:0;
    f.vz=238;f.wallKick=false;f.knock=.58;f.stun=.68;f.fallSound=true;
    freeze=Math.max(freeze,.088);kickCam(d,4,.13);shake=Math.max(shake,4);
  }


  function consume(o,f){
    const hero=f===player,food=o.kind==='noodles';
    if((food&&f.hp>=f.max)||(!food&&hero&&f.qi>=200))return;
    o.taken=f.id;
    if(food)f.hp=Math.min(f.max,f.hp+(hero?30:18));
    else if(hero)gain(65);
    else f.cd=0;
    flash(f.x,f.y-116,hero?(food?'热干面 · 回血':'豆浆 · 回气'):(food?'抢面 · 回血':'抢豆浆 · 提神'),food?'#ffcd79':'#9af2ea',14);
    cue23('cloth',.3,1.42);tone(food?523:731,.12,'sine',.11);
  }
  function spill(s,f){
    if(s.hit.has(f.id)||live-s.at<.22||f.guard>0||f.stun>0||f.knock>0||
      abs(f.x-s.x)>93||abs(f.y-s.y)>33)return;
    s.hit.add(f.id);
    if(f.cargo)drop(f);
    if(f===player){
      adventureGrip.injury(false,s.x);moves=[];chainTime=0;
    }
    f.a=null;f.vx=(sign(f.x-s.x)||1)*151;f.vz=134;f.stun=.48;f.knock=.41;
    f.fallSound=true;f.cd=.69;
    cue23('step',.37,.68);dust(f.x,f.y,1,'#d7bc99',6);
  }
  function advance(dt){
    const s=state(),p=player;
    // Keep the pivot through release, even if a loaded box breaks immediately.
    if(p.boxCast&&(p.stun>0||p.a||p.toss<=.10+1e-6))p.boxCast=null;
    for(const f of [p,...foes]){
      if(!f.cargo)continue;
      if(f.held||f.flight||f.dying||f.stun>0){drop(f);continue}
      const b=f.cargo,a=b.action;
      if(live-b.at<(f===p?liftTime:raidTime))f.dir=b.face;
      if(!b.gripped&&live-b.at>=7/60){
        b.gripped=true;cue23('wood',.46,.83);
        dust(b.x,b.y,b.face,'#c7c1ab',4);
      }
      const active=a&&live+1e-6>=a.at;
      if(active)f.dir=a.dir;
      if(f===p){
        if(!a&&live+1e-6>=b.at+liftTime)streetCarry.steer(b);
        if(active&&a.kind==='smash'&&a.dy){
          b.faceY=a.dy;b.slant=!!a.dx;
        }
        const turned=b.faceY&&(!a||a.kind==='lower'||a.dy===b.faceY);
        const side=turned?(b.slant?.28:0):1;
        streetCarry.swivel(b,f.dir*side,dt);
        if(Math.hypot(f.x-b.lastX,f.y-b.lastY)>.01)stride23(b,f.x-b.lastX,f.y-b.lastY);
        else b.moving=false;
        b.lastX=f.x;b.lastY=f.y;
      }
      if(!active)continue;
      if(!a.started){
        a.started=true;
        if(f===p&&a.kind==='hurl'){
          p.plant=null;p.turnDir=a.dir;p.castBack=a.dy<0;
          p.boxCast=a.dy?{dx:a.dx,dy:a.dy}:null;
          if(p.boxCast&&b.faceY===a.dy)p.boxCast.walkingStart=true;
          p.toss=(toss.end+1)/60-(live-a.at);
          tone(264,.12,'triangle',.15,105);
        }else cue23('swing',.32,f===p?1.06:.68);
      }
      if(live+1e-6>=a.until){
        if(a.kind==='lower')drop(f);
        else launch(f);
      }
    }
    for(const b of boxes){
      if(b.flight)fly(b,dt);
      if(mode!=='play')return;
    }
    // A clean hit on a person takes precedence over opening the box behind them.
    const a=p.a;
    if(a?.normal&&!p.z&&!a.hit.size&&!a.cargoHit&&a.t>=a.wind&&a.t<a.wind+.10){
      const b=boxes.find(b=>loose(b)&&abs(b.y-p.y)<=30&&
        (b.x-p.x)*a.dir>=0&&(b.x-p.x)*a.dir<=a.reach+21);
      if(b){a.cargoHit=true;shatter(b,a.dir,'open')}
    }
    s.spills=s.spills.filter(v=>live-v.at<2.8);
    for(const f of [p,...foes]){
      if(f.boss||f.spar||f.schoolDummy||f.dying||f.gone||f.held||f.flight||f.embed||f.z>9)continue;
      for(const v of s.spills)spill(v,f);
      if(f.cargo||f.stun>0||f.knock>0)continue;
      for(const o of s.supplies){
        if(!o.taken&&live-o.at>(f===p?.36:.6)&&abs(f.x-o.x)<32&&abs(f.y-o.y)<23)consume(o,f);
      }
    }
  }
  return {setup,assign,step,contact,rebound,advance,key,drop,pickable,loose,tryLift,walkRate,liftTime};
})();
