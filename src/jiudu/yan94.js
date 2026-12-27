// 飞燕 · W selects the aerial branches. S still belongs to the original
// drop and catch. No new ground sequence, synthetic foe or input timer.
const yan94=(()=>{
  const moves94=[
    {name:'燕返三叠',keys:'空中 W＋K → K → K',desc:'接连追踢，二脚换边，第三脚送远。',rank:0},
    {name:'踏燕借力',keys:'近浮空敌 W＋空格',desc:'踏敌再起一次，可接空中拳腿。',rank:1},
    {name:'倒挂金钩',keys:'空中 W＋J',desc:'翻身回挑近敌，接追踢或空擒。',rank:1},
    {name:'飞燕坠',keys:'近浮空敌 S＋L',desc:'空擒直落，震开落点附近的敌人。',rank:2}
  ];
  const pale='#fff2c8',jade='#91f4d0',red='#cb4932',ink='#143333';
  const air=p=>p.z>0&&!p.stand&&!p.toss&&!p.qiHold&&p.stun<=0&&p.hp>0&&!adventureGrip.grip;
  const valid=f=>f&&!f.dying&&!f.gone&&!f.held&&!f.flight&&!f.embed&&f.hp>0;
  const canLift=f=>valid(f)&&!f.boss&&f.rank!=='elite';
  const sat=u=>clamp(u,0,1),ease=u=>sat(u)**2*(3-2*sat(u));
  let combo,stepped,hooked,spent,waves,prints,quake,landed;
  function reset(){
    combo=quake=landed=null;stepped=hooked=spent=false;waves=[];prints=[];
  }
  reset();
  function pre(){
    const p=player;
    if(landed&&live-landed.at>.28)landed=null;
    if(!air(p)||p.knock>0){combo=null;if(!p.z)stepped=hooked=spent=false}
    if(combo&&(p.a&&p.a!==combo.move||live>combo.until||!canLift(combo.foe)||!foes.includes(combo.foe)))combo=null;
    waves=waves.filter(v=>live-v.at<.43);
    prints=prints.filter(v=>live-v.at<.14);
  }
  function mark(i){flow94.mark(moves94[i].name)}
  function wave(x,y,z,d,k){waves.push({x,y,z,d,k,at:live})}
  function target(p,i){
    const viable=f=>canLift(f)&&(f.knock<=0||f.z>=10)&&abs(p.y-f.y)<=33&&
      abs(p.x-f.x)<(i===1?101:114)&&abs(f.z-p.z)<(i===1?78:99)&&
      (i!==1||f.z>=10)&&(i===2||(f.x-p.x)*p.dir>=-13||f===p.yanTarget);
    if(viable(p.yanTarget)&&foes.includes(p.yanTarget))return p.yanTarget;
    return foes.filter(viable).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0];
  }
  // Space has no direction in the native queue. Record only this explicit
  // chord, never replace neutral jump, air-step, wind or an L combination.
  function key(k,on){
    const p=player;
    if(k!=='Space'||!on||!down.KeyW||down.KeyS||down.KeyL||heldQi||grappleState.input||
       !air(p)||p.airUsed||stepped||schoolRank()<1)return;
    // A real launch may still be in hit stop, only a few pixels high.
    // Buffer that footfall, but never turn an empty jump into a homing step.
    const v=p.yanTarget;
    const rising=p.a?.yan&&p.a.connected&&canLift(v)&&v.vz>0&&p.a.hit.has(v.id);
    const foe=rising?v:target(p,1);
    if(!foe)return;
    moves.push({k:'step94',t:clock,foe});
    return true;
  }
  function ready(a){
    if(!a)return true;
    if(a.kind==='forge')return a.connected&&a.t*a.rate>=.229;
    return a.yan&&!a.finalAir&&a.connected&&a.t>=a.wind+.046;
  }
  function act(p,m){
    const step=m.k==='step94',a=p.a;
    if(!step&&m.k!=='KeyJ'&&m.k!=='KeyK')return;
    if(!air(p)||m.qi||m.borrow!=null||m.pair||m.pursuit||hasWind(p)||grappleState.input||
       m.dir?.y>0||clock-m.t>.295)return step?true:undefined;
    const k=m.k==='KeyK',up=m.dir?.y<0;
    const more=k&&combo&&combo.foe===p.yanTarget&&(up||!m.dir?.x);
    if(!step&&!up&&!more)return;
    const i=step?1:k?0:2,rank=schoolRank();
    if(rank<moves94[i].rank||step&&stepped||i===2&&hooked||i===0&&spent&&!more)
      return step?true:undefined;
    if(!ready(a))return false;
    const limit=(rank?5:4)+(p.forgeBonus||0);
    if(p.airUsed||(p.airCount||0)>=limit)return step?true:undefined;
    const f=step?m.foe:more?combo.foe:target(p,i);
    if(step&&(!canLift(f)||f.z<5||!foes.includes(f)))return true;
    if(!canLift(f)||abs(f.y-p.y)>34||abs(f.x-p.x)>118||abs(f.z-p.z)>104)return step?true:undefined;
    const beat=more?combo.beat+1:1;
    const d=sign(f.x-p.x)||p.dir,side=f.x+d*46;
    const cross=i===0&&beat===2&&side>=30&&side<=scene.width-30;
    const wind=cross?.167:step?.15:i===2?.138:beat===3?.122:.09;
    const x=step?f.x-23*d:cross?side:f.x-d*(i===2?45:51);
    const count=(p.airCount||0)+(step?0:1);
    const last=beat===3||count>=limit;
    combo=null;
    if(!i)spent=true;
    if(i===2)hooked=true;
    p.a={kind:'airK',wing94:i,beat94:beat,style:1,rank,rate:1,yan:true,leg:true,
      normal:false,qi:false,fromAir:true,finalAir:last,t:0,wind,dur:wind+(last?.235:.185),
      base:step?5:i===2?13:[0,10,11,18][beat],hit:new Set(),falls:new Set(),
      target:f,x0:p.x,y0:p.y,to:clamp(x,27,scene.width-27),row:f.y,cross,dir:d,facing:d,
      reach:step?51:82,width:32};
    p.dir=d;p.airCount=count;p.airUsed=true;p.vx=0;p.chase=null;
    // The target may be falling. Follow its current height for the windup,
    // leaving a normal ballistic miss when the target moves out of the way.
    const aim=f.z+clamp(f.vz*wind-450*wind*wind,-47,48)+(step?55:i===2?20:5);
    p.vz=clamp((clamp(aim,i===2?34:24,step?179:157)-p.z)/wind+630*wind,-285,step?682:322);
    p.glide=0;
    if(!step&&beat===1)mark(i);
    cue23(step?'cloth':'swing',.31,cross?.86:1.04+beat*.1);
    return true;
  }
  function strike(p,a){
    const f=a.target,i=a.wing94,step=i===1;
    if(!canLift(f)||!foes.includes(f)||!p.z||step&&f.z<3)return;
    const dx=(f.x-p.x)*a.dir,dz=f.z-p.z;
    if(dx< -12||dx>a.reach||abs(f.y-p.y)>a.width||dz< (step?-96:-85)||dz>(step?28:83))return;
    a.tried94=true;a.hit.add(f.id);
    const hp=f.hp,finish=a.finalAir;
    const lift=finish?132:step?140:i===2?Math.max(207,375-f.z*1.35):clamp(240-f.z*.9,123,246);
    hurtF(f,a.base,a,finish?416:step?51:99,lift,finish,a.dir);
    if(hp<=f.hp)return;
    a.connected=true;
    const b=a.beat94;
    if(step){stepped=true;mark(1)}
    gain(step?3:finish?10:7);
    freeze=Math.max(freeze,finish?.079:step?.046:i===2?.062:.047);
    cue23(step?'step':'kick',step?.44:.51,finish?.82:step?1.18:1.37-.13*b);
    if(!softMotion)kickCam(a.dir,finish?4:2,.091);
    wave(f.x,f.y,f.z+(step?66:47),a.dir,i===2?'hook':step?'step':finish?'end':'kick');
    if(finish||!valid(f)){
      p.yanTarget=null;p.vz=Math.min(p.vz,-79);p.glide=0;return;
    }
    f.knock=0;f.wallKick=f.fallSound=false;
    p.yanTarget=f;p.airUsed=false;p.glide=f.glide=.19;
    if(f.reacting)f.reacting.kind=i===2?'rise':'kick';
    p.vz=step?clamp((186-p.z)*3.1,132,242):clamp(162+(f.z-p.z)*2+(i===2?95:0),80,302);
    p.vx=a.dir*(step?-89:51);
    if(!i)combo={beat:b,foe:f,move:a,until:live+.42};
  }
  function combat(p,a,dt){
    if(a.airCatch&&!a.dive94&&schoolRank()>=2){
      const f=foes.find(v=>v.flight?.airCatch&&v.flight.attack===a);
      if(f){
        a.dive94=f;a.base=31;
        p.vz=clamp(164-p.z/.25,-616,104);p.glide=0;
        mark(3);cue23('cloth',.34,.83);
      }
      return;
    }
    if(a.wing94==null)return;
    const t=a.t+=dt,u=ease(t/a.wind);
    if(!a.connected){
      p.x=mix(a.x0,a.to,u);p.y=mix(a.y0,a.row,u);p.vx=0;
      if(a.cross&&u>=.57)p.dir=a.dir=-a.facing;
      if(t>=a.wind&&t<a.wind+.097&&!a.tried94)strike(p,a);
    }
    if(t>=a.dur||!p.z&&t>=a.wind)p.a=null;
    return true;
  }
  function hit(a,f,damage){
    if(!a||a.dive94!==f||a.splash94||damage<=0)return;
    a.splash94=true;quake={x:f.x,y:f.y,d:a.dir,foe:f};
  }
  function post(){
    const p=player,a=p.a;
    if(quake){
      // The host resolved the captured body. This secondary ground wave
      // cannot pay for, re-grab or strike that same body a second time.
      const q=quake;quake=null;landed={foe:q.foe,d:q.d,at:live};
      const shock={kind:'slam',style:1,rank:2,leg:true,indirect:true,
        dir:q.d,hit:new Set([q.foe.id]),falls:new Set(),rate:1,t:0};
      for(const f of foes){
        if(!valid(f)||shock.hit.has(f.id)||f.z>17||f.knock>0||abs(f.y-q.y)>33||abs(f.x-q.x)>103)continue;
        shock.hit.add(f.id);hurtF(f,9,shock,221,158,true,sign(f.x-q.x)||q.d);
      }
      wave(q.x,q.y,1,q.d,'slam');freeze=Math.max(freeze,.097);cue23('wood',.36,.6);
    }
    if(!softMotion&&a&&(a.wing94!=null||a.dive94)&&a.t<a.wind+.034&&
       (!prints.length||live-prints.at(-1).at>=.032)){
      prints.push({x:p.x,y:p.y,z:p.z,d:a.dir,frame:frame(a),at:live});
    }
  }
  function hint(){
    if(combo){
      const x=combo.foe.x+combo.move.dir*46;
      if(combo.beat===1)return x<30||x>scene.width-30?'贴墙再点 K、K 追踢':'再点 K 换边，第三脚踢开';
      return '点 K 踢开，也可 S＋K 下劈';
    }
    if(player.z>0&&player.yanTarget&&player.yanTarget.z>4&&!player.airUsed){
      if(schoolRank()>=2)return 'S＋L 空擒砸地，W＋K 追踢';
      if(schoolRank()>=1&&!stepped)return 'W＋空格 借力再跳';
      return 'W＋K 追踢，再点 K 两次';
    }
  }
  // Sole-registered keys. Rotation pivots through the hip, with separate
  // tuck, strike and recovery drawings rather than a spinning standing pose.
  function frame(a){
    const t=a.t,r=t/a.wind;
    if(a.dive94)return t<.086?['hold23',11,106,-.04]:t<.207?['hold23',6,102,.17+.24*ease((t-.086)/.12)]:['hero',15,79,.04];
    if(a.wing94===1)return r<.72?['motion',7,84,-.13]:r<1.6?['motion',11,88,.43]:['tech',4,111,-.1];
    if(a.wing94===2){
      if(r<.62)return ['motion',7,79,1.71*ease(r/.67)];
      if(t<a.wind+.065)return ['motion',10,95,2.18+.53*ease((r-.62)/.51),-1];
      return ['hero',12,87,2.72+3.56*ease((t-a.wind-.065)/.12)];
    }
    if(t>a.wind+.117)return ['motion',7,83,.05];
    if(r<.71)return a.cross?['boxing',10,81,-.24]:['hero',8,102,-.17];
    if(a.beat94===2)return ['boxing',11,95,.04];
    if(a.beat94===3)return ['tech',5,79,.08];
    return ['hero',9,105,-.125];
  }
  function at(x,y,z,d){
    const scale=depth(y);c.translate(proj(x,y),sightY(y));c.scale(scale*d,scale);c.translate(0,-z);
  }
  const grabFrames={11:[1082,725,1435,1078,1225],6:[733,368,1084,710,911]};
  function plate(fr){
    const [key,i,h,angle]=fr,im=images[key];
    if(!im)return false;
    const [l,t,r,b,x=(l+r)/2]=key==='hold23'?grabFrames[i]:rects[key][i],w=h/(b-t);
    c.translate(0,-h*.5);c.rotate(angle);c.scale(fr[4]||1,1);
    c.drawImage(im,l,t,r-l,b-t,(l-x)*w,-h*.5,(r-l)*w,h);
    return true;
  }
  function pose(f){
    const a=f.a;
    if(f!==player){
      const b=f.flight,grab=b?.airCatch&&b.attack.dive94===f;
      const down=landed?.foe===f&&!b&&!f.held&&!f.embed&&(f.knock>0||f.dying>0);
      if(!grab&&!down)return;
      const row=['paper','stick','shade'].indexOf(f.kind);
      if(row<0||!images.duel)return;
      const q=grab?sat(b.t/.245):1;
      const lying=down||q>.83,d=grab?b.d:landed.d;
      const [l,t,r,h]=rects.duel[row*4+(lying?3:2)],scale=(lying?123:104)/(r-l);
      c.save();at(f.x,f.y,f.z,d);
      if(f.dying)c.globalAlpha*=sat(f.dying*4.2);
      c.translate(lying?13:17,lying?-15:-42);
      c.rotate(lying?0:-.34*ease(q));
      c.drawImage(images.duel,l,t,r-l,h-t,-(r-l)*scale*.5,-(h-t)*scale*.5,(r-l)*scale,(h-t)*scale);
      c.restore();return true;
    }
    if(!a||a.wing94==null&&!a.dive94||f.stun>0||!f.hp)return;
    c.save();at(f.x,f.y,f.z,a.dir);const ok=plate(frame(a));c.restore();
    if(ok)return true;
  }
  function curve(x,y,h,k,u,v,col,w){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h,k,u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  // A forked tail unfurls behind the shoulder. The body banks before the
  // second kick changes facing. During the catch the flight follows the grip.
  function swallow(a){
    const t=sat(a.t/(a.dive94?.265:a.wind+.122));
    if(!t||t>=1||softMotion)return;
    const spread=Math.sin(t*Math.PI),d=a.facing||a.dir;
    const lift=a.wing94===1?-1:1;
    c.save();at(player.x,player.y,player.z,d);
    c.globalAlpha*=.89*spread;
    if(a.dive94){c.translate(30*t,-103+88*t);c.rotate(1.11+.42*t)}
    else{
      c.translate(-11-21*spread,-56-15*spread*lift);
      c.rotate(a.cross?-Math.PI*ease((t-.18)/.55):-.21*lift-.44*(1-t));
    }
    const size=.62+.29*spread;
    c.scale(size,size);
    const flap=Math.sin(t*5.45-.67);
    for(const side of [-1,1]){
      c.save();c.scale(1,side);
      const h=21+21*spread+12*flap*side;
      c.beginPath();c.moveTo(6,0);
      c.quadraticCurveTo(-3,h*.75,-49,h);
      c.quadraticCurveTo(-22,h*.51,-22,13);
      c.lineTo(-30,14);c.lineTo(-19,9);c.lineTo(-35,12);
      c.quadraticCurveTo(-17,5,-12,0);
      c.fillStyle=ink;c.fill();c.strokeStyle='#c2f4d6';c.lineWidth=1.3;c.stroke();
      curve(2,1,-7,h*.52,-37,h*.89,jade,1.8);
      curve(-7,1,-18,6,-29,10,pale,1);
      const tail=10+12*spread;
      curve(-7,1,-32,1,-64,tail,jade,3.8);
      curve(-7,1,-32,1,-68,tail,ink,2.4);c.restore();
    }
    ellipse(-7,0,20,7,ink);ellipse(6,-2,7,6,ink);
    curve(-11,3,3,8,11,0,pale,2.6);
    curve(4,2,9,3,11,0,red,2.7);curve(11,-1,13,-2,18,-2,pale,1.5);
    ellipse(9,-3,1.1,1.1,pale);c.restore();
  }
  function sickle(r,theta,angle,width,color){
    c.beginPath();
    for(let i=0;i<=26;i++){
      const u=i/26,b=theta+angle*u;
      const rad=r+width*Math.sin((u**.72)*Math.PI)*(1-u*.58);
      c.lineTo(rad*Math.cos(b),rad*Math.sin(b));
    }
    c.arc(0,0,r,theta+angle,theta,true);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function arc(a){
    const u=sat(a.t/(a.wind+.115));
    if(u>=1)return;
    c.save();at(player.x,player.y,player.z,a.dir);
    c.globalAlpha*=Math.sin(Math.PI*u)*(softMotion?.64:1);
    if(a.dive94||a.wing94===1){
      for(let j=0;j<3;j++)curve(-31+j*19,-82,-50+j*26,-37,24+j*12,-6,[ink,jade,pale][j],6-j*2);
    }else{
      const flip=a.wing94===2;
      c.translate(0,-51);c.scale(1,flip?1:.77);
      const head=flip?1.64-3.85*u:1.04-2.37*u;
      sickle(56,head-.17,2.32,16,ink);
      sickle(58,head-.06,2.3,9.7,jade);
      sickle(63,head,1.37,5,pale);
      sickle(69,head+.32,1.54,2.9,red);
      if(!softMotion)for(let i=0;i<8;i++){
        const theta=head+i*.27,r=66+(i*19%14);
        ellipse(r*Math.cos(theta),r*Math.sin(theta),2-i*.16,1.4,i%2?ink:pale);
      }
    }
    c.restore();
  }
  function fx(front){
    if(!front&&!softMotion)for(const e of prints){
      c.save();at(e.x,e.y,e.z,e.d);c.globalAlpha*=.25*(1-sat((live-e.at)/.14));plate(e.frame);c.restore();
    }
    const a=player.a;
    if(a&&(a.wing94!=null||a.dive94))front?arc(a):swallow(a);
    for(const v of waves){
      const slam=v.k==='slam',u=sat((live-v.at)/(slam?.42:.26));
      if(u===1||!!front===slam)continue;
      c.save();at(v.x,v.y,v.z,v.d);
      const q=1-(slam?.74:.91)*(1-u)**2;
      c.globalAlpha*=(1-u)*(softMotion?.54:1);
      if(slam){
        for(let i=0;i<3;i++)ellipse(0,0,(114-i*16)*q,(32-i*4)*q,[ink,jade,pale][i],false,6-i*2);
      }
      if(!softMotion)for(let i=0;i<(slam?16:9);i++){
        const d=i%2?1:-1,r=(slam?117:48)*(1-i%4*.13),h=(i*17%43)+13;
        const x=d*r*q,y=-h*(slam?Math.sin((u*.87+.13)*Math.PI):q)+(i%3)*9;
        curve(x*.43,y*.46,x*.81,y-5,x,y,[ink,jade,pale,red][i%4],3.7-i%3);
        ellipse(x+d*5,y-3,2,1.6,i%2?ink:pale);
      }
      c.restore();
    }
  }
  return {moves:moves94,reset,pre,post,key,act,combat,hit,hint,pose,fx};
})();
