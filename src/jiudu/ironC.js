// 抱腰与撞墙。只在命中窗内选取一次目标，扣气和按键由公共入口处理。
const ironC=(()=>{
  const names={uproot:'倒拔垂杨柳',ramgate:'撞城门'};
  const owns=k=>k==='uproot'||k==='ramgate';
  const alive=f=>!!f&&f.hp>0&&!f.gone&&!f.dying;
  const free=f=>alive(f)&&!f.held&&!f.flight&&!f.embed;
  const eligible=f=>free(f)&&rowA2(f)!=null&&!f.boss&&f.z<10&&f.knock<=0&&
    !(live<f.patrolSafe)&&!(live<f.safeCatch)&&
    (f.rank!=='elite'||streetBattle.open(f));
  const bound=x=>clamp(x,30,scene.width-30);
  const ramp=(t,a,b)=>easeA2((t-a)/(b-a));
  const to=(x,y,k)=>x+(y-x)*k;
  const cap=v=>clamp(v,0,1);
  let link=null,marks=[],pins=[];
  function release(a,abort){
    if(!link||link.a!==a)return;
    const {p,f}=link;
    link=null;
    if(f.held){
      f.held=false;
      f.z=f.vz=f.vx=0;
      f.stun=abort ? .24 : 0;f.cd=Math.max(f.cd,.38);
      f.knock=0;f.fallSound=false;
    }
    if(abort&&p.a===a)p.a=null;
  }
  function reset(){
    if(link)release(link.a,true);
    if(typeof player!=='undefined'&&owns(player?.a?.kind))player.a=null;
    for(const {f,h} of pins){
      if(f.crater!==h||!f.embed)continue;
      f.embed=f.crater=null;
      f.z=f.vx=f.vz=f.stun=f.pinned=f.pinPower=0;
      h.fade=0;
    }
    pins=[];marks=[];
  }
  function valid(){
    if(!link)return;
    const {a,p,f,room}=link;
    if(p!==player||p.a!==a||scene!==room||!alive(p)||p.stun>0||!f.held||
       !alive(f)||!foes.includes(f)||f.flight||f.embed)release(a,true);
  }
  function pre(){
    valid();
    if(marks.length)marks=marks.filter(b=>live-b.at<.51&&b.room===scene);
    if(pins.length)pins=pins.filter(v=>v.f.embed&&v.f.crater===v.h);
  }
  function start(p,kind){
    if(!owns(kind))return;
    if(link)release(link.a,true);
    const ram=kind==='ramgate';
    const [wind,dur,reach,width,base]=data[kind];
    p.a={kind,style:typeof alley09==='undefined'?db.inner:alley09.form,rank:schoolRank(),t:0,
      base,wind,dur,reach,width,dir:p.dir,rate:1,hit:new Set(),falls:new Set(),qi:true,leg:false,
      normal:false,ranged:false,paid:false,ram,x0:p.x,stepIn:ram?49:25};
    p.combo=0;p.chase=null;p.vx=0;p.plant=null;
    cue23('cloth',.31,ram ? .8 : 1.04);
    cue23('step',.23,.86,.036);
    return true;
  }
  function nearest(p,a){
    // A closed guard or boss in the way blocks a reach through to the next body.
    let first=null,best=Infinity;
    for(const f of foes){
      if(!free(f)||f.z>=10||f.knock>0)continue;
      const gap=(f.x-p.x)*a.dir;
      if(gap< -16||gap>a.reach||abs(f.y-p.y)>a.width)continue;
      const dist=abs(gap)+.35*abs(f.y-p.y);
      if(dist<best){best=dist;first=f}
    }
    return first&&eligible(first)?first:null;
  }
  function catchOne(p,a){
    const f=nearest(p,a);
    a.tried=true;
    if(!f){
      a.missed=true;a.dur=a.wind+(a.ram ? .35:.31);
      cue23('swing',.22,.91);
      return;
    }
    if(f.cargo)streetCargo.drop(f);
    link={p,a,f,room:scene};
    const d=a.dir;
    a.f=f;a.fx=f.x;a.fy=f.y;a.px=p.x;
    a.edge=d===1?scene.width-58:58;
    a.seat=bound(a.ram?(d>0?Math.min(p.x,a.edge-51):Math.max(p.x,a.edge+51)):
       (d>0?Math.max(p.x,109):Math.min(p.x,scene.width-109)));
    a.path=clamp((a.edge-a.seat)*d-51,0,315);
    a.wallRun=a.ram&&abs(a.edge-a.seat)<=366;
    a.travel=.125+Math.max(.115,a.path/865);
    a.dur=a.wind+(a.ram?a.travel+.20:.665);
    Object.assign(f,{held:true,a:null,walking:false,reacting:null,exit21:null,roll:null,
      vx:0,vz:0,z:0,laneVy:0,knock:0,stun:1,wallKick:false,fallSound:false,dir:-d});
    if(f.rank==='elite')f.opening=0;
    p.guard=Math.max(p.guard,.087);
    cue23('catch',.4,.84);cue23('cloth',.19,.86,.052);
    freeze=Math.max(freeze,softMotion ? .018:.034);
  }
  function burstAt(x,y,d,type){
    marks.push({x,y,d,type,room:scene,at:live});
    if(!softMotion){
      kickCam(d,type==='cross'?2.2:4.7,.117);
      if(type!=='wall')dust(x,y,-d,'#c79d64',type==='cross'?5:15);
    }
    const strong=type!=='cross';
    freeze=Math.max(freeze,softMotion ? .027:strong ? .091:.045);
    cue23(strong?'chips':'kick',strong ? .26:.32,strong ? .71:1.07,strong ? .035:0);
  }
  function hitOne(f,a,power,force,up,d){
    if(!free(f)||a.hit.has(f.id))return false;
    const hp=f.hp;
    a.hit.add(f.id);
    hurtF(f,Math.max(1,Math.round(power*(1+.06*tune(0)))),a,force,up,true,d);
    if(f.hp>=hp)return false;
    if(!a.named){
      a.named=true;
      if(typeof flow94!=='undefined')flow94.mark(names[a.kind]);
    }
    return true;
  }
  function lodge(f,a){
    const d=a.dir;
    f.embed=d<0?'左墙':'右墙';
    f.pinned=f.stun=4.2;
    f.vx=f.vz=f.knock=f.pinPower=0;f.z=36;
    f.reacting=null;f.fallSound=f.wallKick=false;
    const h=f.crater={x:f.x,y:f.y,z:f.z,dir:d,back:false,seed:f.id*17,wood:false,age:0,fade:null};
    pins.push({f,h});grappleState.scars.push(h);
    wallImpactA2(f,false);
  }
  function finish(p,a){
    if(p.a!==a)return;
    if(link?.a===a)release(a,true);
    p.a=null;
    if(!dojo)reward(a);
  }
  function land(p,a,d,wall){
    const f=a.f;
    release(a,false);a.did=true;f.dir=-d;p.dir=d;
    a.diveThrow=!a.ram;
    if(wall)a.wall=d<0?'左墙':'右墙';
    const hit=hitOne(f,a,a.base,wall?0:a.ram?304:72,wall?0:a.ram?155:138,d);
    if(hit){
      if(alive(f)){
        f.safeCatch=live+.69;
        if(wall)lodge(f,a);
        else if(!a.ram){
          f.reacting=null;f.knock=.64;f.stun=.71;
        }
      }
      burstAt(f.x,f.y,d,wall?'wall':a.ram?'toss':'earth');
    }
    // A wall hit hands control back on impact so real J / K follow-ups see the embedded victim.
    if(wall)finish(p,a);
    else a.dur=a.t+(a.ram ? .19:.15);
  }
  function lift(p,a,u){
    const f=a.f,d=a.dir;
    const inStep=ramp(u,0,.135),rise=ramp(u,.075,.311),fall=ramp(u,.326,.515);
    p.x=to(a.px,a.seat,inStep);
    f.x=bound(to(a.fx,p.x+d*(44-43*rise-76*fall),inStep));
    f.y=to(a.fy,p.y+1,inStep);
    f.z=96*rise*(1-fall);
    a.arc=rise+fall;
    if(!a.heave&&u>=.133){
      a.heave=true;cue23('throw',.38,.8);
      if(!softMotion)dust(p.x,p.y,-d,'#d7aa6d',5);
    }
    if(!a.turn&&u>=.33){a.turn=true;cue23('swing',.34,.73)}
    if(u>=.515)land(p,a,-d,false);
  }
  function drive(p,a,u){
    const d=a.dir,f=a.f,prev=f.x;
    const take=ramp(u,0,.125),run=cap((u-.125)/(a.travel-.125));
    const distance=a.path*(run*.58+.42*run*run);
    p.x=bound(to(a.px,a.seat,take)+d*distance);
    f.x=bound(to(a.fx,p.x+d*51,take));
    f.y=to(a.fy,p.y,take);
    f.z=take*(9+.8*Math.sin(distance*.12));
    a.run=distance;
    if(u<.11)return;
    if(!a.push){a.push=true;cue23('throw',.31,1.04)}
    if(a.foot!==Math.floor(distance/59)){
      a.foot=Math.floor(distance/59);
      cue23('step',.22,a.foot%2?1.05:.86);
      if(!softMotion)dust(p.x-18*d,p.y,d,'#d0a771',4);
    }
    // Sweep the actual segment traveled by the captive, including the last step at the wall.
    for(const g of foes){
      if(g===f||a.hit.has(g.id)||!eligible(g)||abs(g.y-f.y)>34)continue;
      if(g.x<Math.min(prev,f.x)-34||g.x>Math.max(prev,f.x)+34)continue;
      if(hitOne(g,a,a.base*.52,338,183,d))burstAt(g.x,g.y,d,'cross');
    }
    if(run>=1)land(p,a,d,a.wallRun);
  }
  function combat(p,a,dt){
    if(!owns(a.kind))return;
    a.t+=dt;
    if(!a.tried){
      // Do not step through a body already within the arms.
      const offset=a.stepIn*ramp(a.t,.018,a.wind);
      let stop=offset;
      for(const f of foes){
        const x=(f.x-a.x0)*a.dir;
        if(free(f)&&f.z<10&&f.knock<=0&&x>=-16&&abs(f.y-p.y)<=a.width)stop=Math.min(stop,Math.max(0,x-45));
      }
      p.x=bound(a.x0+a.dir*stop);
      if(a.t+1e-6>=a.wind)catchOne(p,a);
    }
    if(link?.a===a&&!a.did){
      const u=Math.max(0,a.t-a.wind);
      if(a.ram)drive(p,a,u);else lift(p,a,u);
    }
    if(a.t>=a.dur)finish(p,a);
    return true;
  }
  // Paint both bodies at the planted foot: the captive passes behind the
  // shoulder once, without changing the street's sorting or global poses.
  function rootPose(p,a,u){
    const f=a.f,v=a.arc||0;
    const x=(f.x-p.x)*a.dir;
    if(u<.085){
      foe22(f,0,x+8,0,-.08);
      if(u<.039)paintHold23(17,0);else link22(0,3);
    }else{
      const flip=u>=.325;
      if(u<.147)foe22(f,1,x-21,-72-f.z,-.29);
      else foe22(f,2,x,-43-f.z,-.66+v*.74);
      if(flip)c.scale(-1,1);
      if(u<.118)link22(2);else if(u<.144)link22(3);
      else if(u<.205)hero22(5);
      else if(u<.276)hero22(6);
      else if(u<.374)link22(4);
      else if(u<.452)hero22(7,3);
      else link22(5,6);
      if(flip)c.scale(-1,1);
      if(!softMotion&&u>.15){
        const angle=-.36-2.57*ramp(u,.15,.515);
        ribbon(3,-53,104,angle,1.18,10,1.04,'#1b2b26c9',-1);
        ribbon(3,-53,102,angle,1.08,4,1.04,'#e8b052ed',-1);
        ribbon(3,-53,112,angle+.05,.88,1.6,1.02,'#fff4c9',-1);
      }
    }
  }
  function ramPose(p,a,u){
    const f=a.f,x=(f.x-p.x)*a.dir,v=a.run||0;
    const stride=v/19,bob=softMotion?0:Math.sin(stride*Math.PI)*2;
    if(u>.12&&!softMotion){
      for(let j=0;j<5;j++){
        const w=Math.min(v*.7,86+j*7),y=-74+j*12;
        poly([10,y-2,-w,y+5+Math.sin(j*3+v*.12)*3,2,y+2],j%2?'#e7bf78cc':'#372a25b5');
      }
    }
    if(u<.1)foe22(f,0,x+10,0,-.09);
    else foe22(f,1,x-12,-85-f.z+bob,.28);
    if(u<.076)link22(0,2);else if(u<.15)paintHold23(14,3);
    else {
      c.save();c.translate(4,bob);c.rotate(.09);
      paintHold23(8+Math.floor(stride)%4,0);c.restore();
      if(!softMotion)ribbon(13,-52,65,.58,1.24,4,.93,'#ffe7a0da');
    }
  }
  function pose(f){
    const a=player?.a;
    if(!a||!owns(a.kind))return;
    if(f!==player){
      if(f===link?.f&&a===link.a)return true;
      if(f===a.f&&!a.ram&&a.did&&a.hit.has(f.id)&&free(f)&&f.knock>0){
        c.save();const k=depth(f.y);
        c.translate(proj(f.x,f.y),sightY(f.y));c.scale(k*f.dir,k);
        c.translate(0,-f.z);c.rotate(-Math.min(.2,f.z*.023));
        stamp('duel',rowA2(f)*4+3,sizeA2(f));c.restore();return true;
      }
      return;
    }
    const u=a.t-a.wind,k=depth(f.y);
    c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(k*f.dir,k);
    if(u<0||a.missed){
      if(u<-.075)stamp('boxing',4,.421);
      else if(u<-.029)hero22(1);
      else if(u<.105)paintHold23(a.ram?14:17,2);
      else if(u<.22)link22(0);
      else stamp('boxing',4,.421);
    }else if(a.did){
      if(a.t<a.dur-.062)link22(5,5);else stamp('boxing',4,.42);
    }else if(link?.a===a){
      if(a.ram)ramPose(f,a,u);
      else rootPose(f,a,u);
    }
    c.restore();return true;
  }
  function fx(front){
    for(const b of marks){
      const q=cap((live-b.at)/.51),v=1-(1-q)**3,k=depth(b.y);
      const earth=b.type==='earth',wall=b.type==='wall',small=b.type==='cross';
      c.save();c.translate(proj(b.x,b.y),sightY(b.y));c.scale(b.d*k,k);
      c.globalAlpha*=1-q;
      if(!front&&earth){
        const radius=21+107*v;
        ellipse(0,0,radius,radius*.28,'#372319ae',false,8-7*q);
        ellipse(0,0,radius+4,radius*.28,'#ffce74',false,2.3);
        c.save();c.scale(1,.32);
        for(let j=0;j<9;j++){
          c.rotate(.698);
          const x=radius*(.54+.34*Math.sin(9*j));
          poly([0,2,x*.32,-7,x*.61,-3,x,-7,x*.63,0,x*.35,-2],'#261e19da');
        }
        c.restore();
      }else if(front){
        c.translate(0,earth?-8:wall?-78:-52);
        if(wall)c.rotate(-Math.PI/2);
        if(small)c.scale(.62,.62);
        const glow=cap(1-q*3.25);
        if(glow){
          c.save();c.scale(glow,glow);
          for(let j=0;j<7;j++){
            const t=(j-3)*10;
            poly([-5,0,t*1.6,-14-24*(j%3===0),5,0],j%2?'#e49545':'#ffe6a3');
          }
          poly([-41,2,-11,-4,2,-11,37,2,8,2,4,6],'#fff4c9');
          c.restore();
        }
        if(!softMotion)for(let j=0;j<13;j++){
          const x=(j-6)*14*v,y=-(16+(j*13)%41)*4*q*(1-q);
          poly([x*.34,y*.27,x-3,y+1,x+2,y-5,x+4,y],j%3?'#dca456':'#291a15');
          line(x,y,x+2,y-3,'#ffefb7',1.8);
        }
      }
      c.restore();
    }
  }
  return {start,combat,pose,fx,reset,pre,post:valid};
})();
