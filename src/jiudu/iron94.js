// 寸劲 · 擒投。第一次摔、撞墙、断绳由原有抓摔处理，只在确认目标后追加动作。
const iron94=(()=>{
  const moves94=[
    {name:'霸王折腰',keys:'抓后反向＋K，再K',desc:'背摔时再按一次腿，追身抄起，再砸回脚边。',rank:0},
    {name:'铁锁连环',keys:'抓住后 S＋J',desc:'借手里的人扫开前后同伴，收回来还能接摔。',rank:1},
    {name:'崩墙靠',keys:'摔上侧墙，再K',desc:'嵌进左右墙时追肩破墙，架上的人仍用拳断绳。',rank:1},
    {name:'伏虎震',keys:'倒地旁 W＋J',desc:'踏到倒地者身旁出掌，震开同排援兵。',rank:2}
  ];
  const hasMove=i=>schoolRank()>=moves94[i].rank;
  const alive=f=>!!f&&!f.dying&&!f.gone&&f.hp>0;
  const side=h=>h==='左墙'||h==='右墙';
  const clear=f=>alive(f)&&!f.held&&!f.embed&&!f.flight;
  const low=f=>clear(f)&&!f.boss&&f.knock>0&&f.z<=9&&f.vz<=0;
  const near=(p,f,x,y)=>abs(f.x-p.x)<=x&&abs(f.y-p.y)<=y;
  const sat=v=>clamp(v,0,1);
  const smooth=(t,l,r)=>easeA2((t-l)/(r-l));
  const dirTo=(p,f)=>sign(f.x-p.x)||p.dir;
  let reserved,catching,spent,marks;
  function reset(){
    if(catching)release(catching);
    reserved=catching=null;spent=new Set();marks=[];
  }
  reset();
  function ground(p){
    return foes.filter(f=>low(f)&&!spent.has(f)&&near(p,f,157,49))
      .sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0];
  }
  const wallTarget=p=>foes.find(f=>alive(f)&&side(f.embed)&&f.crater&&!f.crater.back&&
    !f.crater.streetRack&&near(p,f,202,45));
  function candidate(f){
    const l=f.flight;
    if(!alive(f)||!l||l.back||l.streetRack||l.cast||l.axisY||l.follow)return;
    if(side(l.wall)&&hasMove(2))return 2;
    if(!l.wall&&l.attack?.reverse&&hasMove(0))return 0;
  }
  function reserve(f){
    const i=candidate(f);
    if(i==null)return;
    const l=f.flight;
    if(i===0&&!l.free)l.endX=clamp(l.pivot+l.d*86,36,scene.width-36);
    reserved={f,l,i};
    return true;
  }
  function key(k,on){
    if(!on||k!=='KeyK'||player.stun>0||player.z>0||down.KeyL||heldQi||grappleState.input)return;
    const g=grappleState.grip;
    if(g){
      const cmd=moves.find(m=>m.pair===g&&m.type==='throw');
      if(cmd&&!cmd.follow&&cmd.dir?.x&&!cmd.dir.y){
        // Two separate K edges in one frame must not turn a single K into a double.
        cmd.double94=true;
      }
      return;
    }
    const f=foes.find(u=>candidate(u)!=null);
    if(f&&!player.a)return reserve(f);
    const v=grappleState.vector();
    if(!player.a&&!v.y&&hasMove(2)&&wallTarget(player)&&!moves.length){
      moves.push({k:'KeyK',wall94:wallTarget(player),dir:v,t:clock});
      return true;
    }
  }
  function start(i,f,g=null){
    const p=player,d=i===1?p.dir:dirTo(p,f);
    const a=p.a={kind:['grab','grab','shoulder','hammer'][i],iron94:i,style:0,rank:schoolRank(),
      dir:d,t:0,wind:[.34,.10,.19,.175][i],dur:[.59,.48,.44,.49][i],rate:1,normal:false,
      hit:new Set(),falls:new Set(),f,g,x:p.x,y:p.y,fx:f.x,fy:f.y};
    p.dir=d;p.vx=0;p.toss=0;p.combo=0;p.plant=null;p.gripCast=null;
    if(i===0){
      f.vz=f.z=f.vx=0;f.held=true;f.reacting=null;f.fallSound=false;
      catching=a;
    }
    if(i===1){
      g.sweep94=true;g.beat=0;g.age=Math.min(g.age,1.77);g.moving=false;
    }
    if(i===2)a.finish=f;
    if(i===3)spent.add(f);
    flow94.mark(moves94[i].name);
    cue23(i===2?'step':'cloth',.33,i===1?1.26:.78);
    return a;
  }
  function act(p,m){
    if(p.a?.iron94!=null)return false;
    const g=grappleState.grip;
    if(m.pair){
      if(g!==m.pair)return;
      if(m.double94&&m.type==='throw'&&!m.follow)reserved={f:g.f,g};
      if(m.type!=='beat'||m.dir?.y!==1||down.KeyL||grappleState.input||m.dir.x||g.sweep94||!hasMove(1))return;
      if(g.beat>0&&stepTime21(g)+1e-6<grabArts21[g.count].link)return false;
      start(1,g.f,g);return true;
    }
    if(g||p.z||p.stand||m.qi||p.qiHold||m.pursuit||m.borrow!=null||grappleState.input)return;
    if(m.wall94){
      if(clock-m.t>.32||m.wall94!==wallTarget(p)||!hasMove(2))return true;
      if(p.toss>.10||p.a)return false;
      start(2,m.wall94);return true;
    }
    if(m.k!=='KeyJ'||m.dir?.y!==-1||m.dir.x||!hasMove(3)||clock-m.t>.3||targetA(true))return;
    if(p.a&&!normalOpenA(p.a))return;
    const f=ground(p);
    if(f){
      if(p.toss>.1)return false;
      if(p.a)reward(p.a);
      start(3,f);return true;
    }
    if(foes.some(u=>clear(u)&&u.knock>0&&u.z>0&&!spent.has(u)&&near(p,u,153,43)))return false;
  }
  function release(a){
    if(catching!==a)return;
    const f=a.f;catching=null;
    f.held=false;f.z=f.vz=0;
    f.stun=Math.max(.31,f.stun);f.knock=Math.max(.26,f.knock);
  }
  function post(){
    const p=player;
    if(catching&&(p.a!==catching||p.stun>0||!alive(p)))release(catching);
    for(const f of spent)if(!alive(f)||f.knock<=0&&p.a?.f!==f)spent.delete(f);
    if(!reserved)return;
    const {g,f,l,i}=reserved;
    if(g&&grappleState.grip===g)return;
    if(g){reserved=null;reserve(f);return}
    if(f.flight===l&&alive(f)&&!l.follow&&p.stun<=0&&!p.a)return;
    reserved=null;
    if(!alive(f)||p.stun>0||p.a||!alive(p)||grappleState.grip||grappleState.input||l.follow||!l.attack.connected)return;
    if(i===2&&side(f.embed)&&near(p,f,226,46))start(2,f);
    if(i===0&&clear(f)&&f.knock>0&&near(p,f,211,45))start(0,f);
  }
  function hit(a,f){
    // The generic wall notification shares this exact hit. Keep the move's own title.
    if(player.a?.iron94===2&&player.a.f===f&&a.wallBreak)a.sealed94=true;
  }
  function pre(dt){
    marks=marks.filter(b=>live-b.at<.46);
  }
  function impact(x,y,d,i){
    marks.push({x,y,d,i,at:live});
    const hard=i!==1;
    cue23(i===2?'elbow':hard?'slam':'kick',hard ? .54 : .38,[.72,1.03,.82,.65][i]);
    if(hard)cue23('chips',.21,.86,.046);
    freeze=Math.max(freeze,softMotion ? .032 : hard ? .084 : .046);
    if(!softMotion){dust(x,y,d,'#e0ad68',hard?13:6);kickCam(d,hard?4.7:2,.103)}
  }
  function deal(f,a,n,v,h,k,d){
    if(!clear(f)||a.hit.has(f.id))return false;
    a.hit.add(f.id);
    const hp=f.hp;
    hurtF(f,n,a,v,h,k,d);
    return f.hp<hp;
  }
  function fold(p,a,u){
    const f=a.f,d=a.dir;
    if(a.did)return;
    if(!alive(f)||!f.held||catching!==a){release(a);p.a=null;return}
    const step=Math.max(0,abs(a.fx-a.x)-64);
    p.x=clamp(a.x+d*step*smooth(u,0,.138),31,scene.width-31);
    const lift=smooth(u,.094,.237),drop=smooth(u,.239,a.wind);
    f.x=clamp(mix(a.fx,p.x+d*(62-48*lift+64*drop),smooth(u,.012,.14)),26,scene.width-26);
    f.y=mix(a.fy,p.y+2,lift);f.z=101*lift*(1-drop);
    if(u>.12&&!a.lifted){a.lifted=true;cue23('throw',.38,.8)}
    if(u>=a.wind){
      a.did=true;release(a);
      if(deal(f,a,21,54,123,true,d)){
        f.reacting=null;f.safeCatch=live+.66;
        impact(f.x,f.y,d,0);
      }
    }
  }
  function sweep(p,a,u){
    const g=a.g,d=a.dir;
    if(g!==grappleState.grip||!alive(g.f)){p.a=null;return}
    const q=sat((u-.05)/.36),turn=q*TAU;
    a.rx=d*106*Math.cos(turn);a.ry=39*Math.sin(turn);
    if(!a.swung&&u>=.08){a.swung=true;cue23('swing',.42,.84)}
    if(u>.06&&u<=.416){
      for(const f of foes){
        if(f===g.f||!clear(f)||f.knock>0||f.z>54||!near(p,f,167,71))continue;
        const x=(f.x-p.x-a.rx)/65,y=(f.y-p.y-a.ry)/39;
        if(x*x+y*y>1)continue;
        const side=dirTo(p,f);
        if(deal(f,a,17,261,116,true,side))impact(f.x,f.y,side,1);
      }
    }
  }
  function drive(p,a,u){
    if(a.did)return;
    const f=a.f,d=a.dir;
    if(!alive(f)||!side(f.embed)||!f.crater||f.crater.streetRack){p.a=null;return}
    const t=smooth(u,.034,a.wind);
    p.x=clamp(mix(a.x,f.x-d*46,t),27,scene.width-27);p.y=mix(a.y,f.y,t);
    if(t>.12&&!a.driven){a.driven=true;cue23('swing',.34,.79)}
    if(u>=a.wind){
      a.did=true;smashA2(f);impact(f.x,f.y,d,2);
    }
  }
  function quake(p,a,u){
    if(a.did)return;
    const d=a.dir,f=a.f;
    const t=smooth(u,0,.13);
    p.x=clamp(mix(a.x,a.fx-d*46,t),27,scene.width-27);
    p.y=mix(a.y,a.fy,t);
    if(u<a.wind)return;
    a.did=true;
    const x=p.x+d*46,y=p.y;
    impact(x,y,d,3);
    for(const g of foes){
      if(!clear(g)||g.z>9||Math.hypot((g.x-x)/124,(g.y-y)/42)>1)continue;
      if(g===f){
        if(g.stun<=0&&g.knock<=0)continue;
        if(deal(g,a,22,125,94,true,d)){g.reacting=null;g.safeCatch=live+.48}
      }else if(g.knock<=0)deal(g,a,12,164,0,false,sign(g.x-x)||d);
    }
  }
  function combat(p,a,dt){
    if(a.iron94==null)return;
    const u=a.t+=dt;
    [fold,sweep,drive,quake][a.iron94](p,a,u);
    if(u>=a.dur&&p.a===a)p.a=null;
    return true;
  }
  function pose(f){
    const a=player.a;
    if(a?.iron94==null)return;
    if(f!==player){
      if(f!==a.f)return;
      if(a.iron94===1||a===catching)return true;
      if((a.iron94===0||a.iron94===3)&&a.did&&a.hit.has(f.id)&&f.knock>0&&clear(f)&&rowA2(f)!=null){
        // A low bounce keeps the victim on the ground drawing instead of flashing an upright hurt pose.
        const k=depth(f.y),tilt=Math.min(.19,f.z*.024);
        c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(k*f.dir,k);
        c.translate(0,-f.z);c.rotate(-tilt);
        stamp('duel',rowA2(f)*4+3,sizeA2(f));c.restore();return true;
      }
      return;
    }
    const u=a.t,d=a.dir,k=depth(f.y),n=u*60;
    c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(d*k,k);
    if(a.iron94===0){
      if(!a.did){
        const b=a.f,q=smooth(u,.10,.235),down=smooth(u,.23,.34);
        foe22(b,2,(b.x-f.x)*d,-36-b.z,.12+q*.29-down*.57);
      }
      if(n<6)link22(5);else if(n<10)link22(2);else if(n<15)hero22(6);else if(n<19)hero22(7);
      else if(n<28)paintHold23(17,5);else stamp('boxing',4,.42);
      if(n>14&&n<22&&!softMotion)ribbon(0,-70,76,-1.6+smooth(u,.23,.34)*2.11,1.16,6,.9,'#ffc878');
    }else if(a.iron94===1){
      const q=sat((u-.05)/.36),angle=q*TAU,amp=smooth(u,0,.09)*(1-smooth(u,.36,.48));
      if(n<2||n>24)clinch23(a.g);
      else{
        const body=()=>foe22(a.f,2,(a.rx||0)*d*.82,-64+(a.ry||0)*.61,(.39*amp)*Math.cos(angle));
        if(a.ry<=0)body();
        c.save();c.scale(Math.cos(angle)<0?-1:1,1);paintHold23(n<6||n>21?3:11,0);c.restore();
        if(a.ry>0)body();
        if(!softMotion){
          ribbon(0,-59,118,angle,1.9,8,.35,'#201e1ecc');
          ribbon(0,-59,120,angle,1.81,3,.35,'#fab154e6');
          ribbon(0,-59,111,angle-.06,1.53,1.4,.34,'#fff0c0');
        }
      }
    }else if(a.iron94===2){
      if(n<4)hero22(8,-4);
      else if(n<9)stamp('boxing',6,.43);
      else if(n<19)stamp('boxing',7,.45,1,2);
      else hero22(9);
      if(!softMotion&&n>4&&n<15){
        const trail=1-sat((n-10)/5);
        for(let j=0;j<4;j++){
          const y=-72+j*12;
          poly([16,y,-(77+17*(j%3))*trail,y+13,3,y-5],j===2?'#f8be63a8':'#3525209c');
        }
        ribbon(6,-49,54,.06,.86,7,.95,'#ffcb6fcb');
      }
    }else{
      if(n<4)paintHold23(13,0);else if(n<8)paintHold23(14,0);
      else if(n<20){c.save();c.translate(4,0);c.rotate(.26);paintHold23(17,2);c.restore()}
      else stamp('boxing',4,.42);
      if(!softMotion&&n>=7&&n<12)ribbon(4,-52,70,-1+1.6*smooth(n,6,11),1.25,8,.84,'#ffca65d9');
    }
    c.restore();return true;
  }
  function fx(front){
    for(const b of marks){
      const q=sat((live-b.at)/.46),r=1-(1-q)**3,side=b.i===2,k=depth(b.y);
      c.save();c.translate(proj(b.x,b.y),sightY(b.y));c.scale(k*b.d,k);c.globalAlpha*=1-q;
      if(!front&&!side){
        const size=(b.i===3?124:b.i===1?59:93)*r;
        if(b.i===3||b.i===0){
          c.save();c.scale(1,.34);
          for(let j=0;j<9;j++){
            c.rotate(.69813);
            const h=(.61+.28*Math.sin(j*12.23))*size;
            poly([1,1,h*.52,-7,h*.37,-2,h,1,h*.33,3,h*.41,-2],'#261e1ac9');
            if(j%2)poly([h*.21,4,h*.58,8,h*.41,6,h,-6],'#ffd085c0');
          }
          c.restore();
          ribbon(0,0,size*.75,-.08,2.1,5,.28,'#bf6839c0');
        }
        ellipse(0,0,6+size,3+size*.27,'#311c16b5',false,6*(1-q)+.5);
        ellipse(0,-2,7+size,3+size*.29,'#ffe69b',false,2.4);
      }else if(front){
        c.translate(0,side?-64:b.i===1?-41:-5);
        if(side)c.rotate(-Math.PI/2);
        if(q<.38){
          const peak=1-q/.38;
          poly([-41*peak,0,-13,-5,0,-42*peak,6,-6,39*peak,-14,8,2,0,5],'#ffd578e0');
          ellipse(0,-2,18*peak,7*peak,'#fff4c8');
        }
        if(!softMotion)for(let j=0;j<13;j++){
          const x=(j-6)*13*r,y=-(12+(j*17)%33)*4*q*(1-q);
          line(.28*x,.27*y,x,y,j%3===0?'#311e19':'#eba74c',j%4+1);
          line(x,y,x+3,y-3,'#ffefac',1.9);
        }
      }
      c.restore();
    }
  }
  function hint(){
    if(grappleState.grip)return hasMove(1)&&!grappleState.grip.sweep94?'S＋J 扫开同伴　反向＋K 再 K 背摔':'反向＋K 再 K  二次背摔';
    if(foes.some(f=>candidate(f)===0))return '再按 K  霸王折腰';
    if(hasMove(2)&&wallTarget(player))return 'K  崩墙靠';
    if(hasMove(3)&&ground(player))return 'W＋J  伏虎震';
  }
  return {moves:moves94,reset,pre,post,hit,key,act,combat,pose,fx,hint};
})();
