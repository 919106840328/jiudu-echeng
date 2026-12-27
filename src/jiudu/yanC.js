// 风车破阵腿 · 穿云连环踢. The host owns the input edges and the qi bill.
const yanC=(()=>{
  const floorBeats=[.105,.242,.394], airBeats=[.06,.192,.346];
  const sat=x=>clamp(x,0,1), ease=x=>sat(x)**2*(3-2*sat(x));
  const usable=f=>f&&f.hp>0&&!f.gone&&!f.dying&&!f.held&&!f.flight&&!f.embed;
  const ordinary=f=>!f.boss&&f.rank!=='elite';
  const airborne=p=>p.z>0&&!p.stand;
  const ink=[];
  let spent=null;
  function reset(){spent=null;ink.length=0}
  function pre(){
    if(spent&&(spent!==player||!airborne(player)))spent=null;
    for(let i=ink.length-1;i>=0;i--){
      const e=ink[i];if(scene!==e.room||live<e.at||live-e.at>=e.life)ink.splice(i,1);
    }
  }
  function splash(x,y,z,d,power){
    if(ink.length>=14)ink.shift();
    ink.push({room:scene,x,y,z,d,power,at:live,life:power?.29:.19});
  }
  function act(p,m){
    if(m.k!=='KeyL'||m.pair||m.pursuit||m.borrow!=null||!airborne(p)||
       moveKeys[4][equippedIndex(4)]!=='cloudkick')return;
    if(spent===p||p.a?.kind==='cloudkick')return true;
    const a=p.a;
    // The existing S+L edge is 'snatch'. Only open L on a confirmed,
    // non-final aerial pursuit. All other edges stay in the normal queue.
    if(!a?.yan||a.finalAir||!a.connected||p.airUsed||p.toss>0||p.qiHold||
       clock-m.t>.295||!dojo&&p.qi<100)return;
    if(a.t<a.wind+.041)return false;
    reward(a);
    return startQiKey();
  }
  function target(p,d,reach,width,height){
    let best=null,score=Infinity;
    for(const f of foes){
      const dx=(f.x-p.x)*d,dy=abs(f.y-p.y),dz=abs(f.z-p.z);
      if(!usable(f)||dx< -9||dx>reach||dy>width||dz>height||f.knock>0&&f.z<5)continue;
      if(f===p.yanTarget)return f;
      const v=abs(dx-54)+dy*1.35+dz*.65;
      if(v<score){score=v;best=f}
    }
    return best;
  }
  function start(p,kind){
    const air=kind==='cloudkick';
    if(!air&&kind!=='windmill')return;
    const [wind,dur,reach,width,base]=data[kind],dir=p.dir;
    const aim=air&&target(p,dir,reach+17,width,110);
    // High pursuits need a few extra frames for the rising knee. Use
    // ballistic motion to close the height gap, never snap to a target.
    const high=aim&&aim.z-p.z>37;
    p.a={kind,style:db.inner,rank:schoolRank(),t:0,base,wind,dur,dir,reach,width,
      rate:1,normal:false,qi:true,leg:true,fromAir:air,ranged:false,hit:new Set(),falls:new Set(),
      wheelC:true,beatC:0,aim,beats:air?(high?[.097,.215,.361]:airBeats):floorBeats,
      caroms:[],swept:new Set(),pitch:0};
    p.combo=0;p.chase=p.yanTarget=null;p.vx=0;
    if(air){
      spent=p;p.airUsed=true;p.glide=0;
      const gap=aim?(aim.x-p.x)*dir:92;
      p.vx=dir*clamp((gap-55)*10,0,441);
      p.vz=aim?clamp((Math.max(28,aim.z)-p.z)*(high?10:12)+aim.vz*.56+70,-330,742):clamp(p.vz,42,158);
    }
    cue23(air?'cloth':'step',.29,air?1.32:.91);
    if(typeof flow94!=='undefined')flow94.mark(air?'穿云连环踢':'风车破阵腿');
    return true;
  }
  // Deal a real contact before reacting. A guarded or evaded leg must
  // never drag the target, trigger a wake, or pay out a second time.
  function strike(f,a,d,amount,force,lift,finish,low){
    const hp=f.hp,beat=a.lastBeat,marker=effects.length;
    a.hit.add(f.id);
    hurtF(f,Math.round(amount*(1+.06*tune(1))),a,force,lift,finish,d);
    if(f.hp>=hp&&!(f.spar&&a.lastBeat!==beat))return false;
    if(f.reacting&&ordinary(f))f.reacting.kind=finish?'rise':'kick';
    // Position this strike's flash at shin or chest height. Keep the
    // impact read short on a linking beat so it never hides the next foot.
    const z=f.z+(low?finish?37:22:54);
    for(let i=marker;i<effects.length;i++){
      const e=effects[i];
      if((e.type==='hit'||e.type==='ring'||e.type==='strike')&&
         abs(e.x-f.x)<=10&&e.y===f.y&&e.t===0){
        e.z=z;
        if(!finish)e.life=Math.min(e.life,.117);
        if(e.type==='hit'||e.type==='ring')e.color=finish?'#ffe19b':'#c0ecd6';
      }
    }
    splash(f.x-10*d,f.y,z,d,finish);
    return true;
  }
  function impactC(d,i){
    const power=i===2;
    cue23(power?'slam':'kick',power?.52:.32,power?.94:1.28+i*.16);
    if(power){
      freeze=Math.max(freeze,.081);
      if(!softMotion)kickCam(d,4,.115);
    }
  }
  function sweep(p,a,i){
    const last=i===2,side=i===1?-a.dir:a.dir;
    let contact=0;
    for(const f of foes){
      const dx=f.x-p.x,d=sign(dx)||a.dir;
      if(!usable(f)||f.knock>0&&f.z<6||abs(f.y-p.y)>a.width||f.z-p.z>(last?68:40))continue;
      if(!last&&(side!==d||a.swept.has(f.id)))continue;
      const linked=last&&a.swept.has(f.id);
      if(abs(dx)>a.reach+(linked?13:0))continue;
      a.swept.add(f.id);
      if(!strike(f,a,d,last?a.base-11:11,last?486:69,last?251:159,last,true))continue;
      contact=contact||d;
      if(last&&ordinary(f)&&usable(f)&&f.vx*d>280)
        a.caroms.push({f,d,x:f.x});
    }
    if(contact)impactC(contact,i);
  }
  // An outward-flung body may clip one new bystander on its actual path.
  // Never hop to a second lane, relay recursively or hit a swept foe again.
  function collide(a){
    for(const body of a.caroms){
      const {f,d,x}=body;
      if(body.done||!foes.includes(f)||!usable(f)||f.knock<=0||f.vx*d<=0)continue;
      for(const g of foes){
        if(!usable(g)||a.swept.has(g.id)||g.knock>0||abs(g.y-f.y)>26||
           abs(g.z-f.z)>48||(g.x-x)*d<0||(g.x-f.x)*d>37)continue;
        body.done=true;a.swept.add(g.id);
        const echo={...a,indirect:true,hit:new Set()};
        if(strike(g,echo,d,12,324,169,true,false))cue23('kick',.31,.84);
        break;
      }
      body.x=f.x;
    }
  }
  function kick(p,a,i){
    const d=a.dir,last=i===2;
    // Lock after the first connection. If they escape, commit to recovery.
    const f=i?a.victim:a.aim||target(p,d,a.reach,a.width,91);
    const dx=f&&(f.x-p.x)*d;
    if(!usable(f)||!foes.includes(f)||dx< -10||dx>a.reach||abs(f.y-p.y)>a.width||
       abs(f.z-p.z)>91||f.knock>0&&f.z<5){
      p.vx*=.43;p.vz=Math.min(p.vz,16);a.miss=true;return;
    }
    const mobile=ordinary(f);
    a.pitch=clamp(Math.atan2(p.z-f.z,Math.max(49,dx)),-.87,.76);
    if(!strike(f,a,d,last?a.base-17:8+i,last?542:mobile?428:102,
              last?197:mobile?123:48,last,false)){a.miss=true;p.vx*=.3;return}
    impactC(d,i);
    if(!last&&usable(f)){
      a.victim=f;
      // Follow the same friction arc. No write to the victim's position,
      // held state or boss armor. Leave breathing room against a wall.
      const room=d>0?scene.width-27-p.x:p.x-27;
      p.vx=d*clamp((mobile?428:0)+(dx-54)*8,0,Math.min(553,Math.max(0,room-38)*8));
      p.vz=clamp(109+(f.z-p.z)*3,27,343);
    }else{
      p.vx=-d*104;p.vz=Math.min(p.vz,-32);
    }
  }
  function combat(p,a,dt){
    if(!a.wheelC)return;
    const air=a.fromAir,beats=a.beats;
    a.t+=dt;
    if(air&&!airborne(p)){p.vx=0;spent=null;reward(a);p.a=null;return true}
    if(!air&&!a.planted&&a.t>=.063){
      a.planted=true;dust(p.x,p.y,-a.dir,'#c6af82',5);cue23('cloth',.23,1.12);
    }
    const i=a.beatC;
    if(!a.miss&&i<3&&a.t+1e-6>=beats[i]){
      a.beatC++;a.hit.clear();
      cue23('swing',i===2?.35:.23,i===2?.99:1.22+i*.2);
      if(air)kick(p,a,i);else sweep(p,a,i);
    }
    if(!air&&a.caroms.length)collide(a);
    if(a.t+1e-6>=(a.miss?beats[a.beatC-1]+.192:a.dur)){
      reward(a);p.a=null;
    }
    return true;
  }
  function at(x,y,z,d){
    const s=depth(y);c.translate(proj(x,y),sightY(y));c.scale(s*d,s);c.translate(0,-z);
  }
  function frame(sheet,n,size,x,y,angle=0,d=1){
    const r=rects[sheet][n],half=(r[3]-r[1])*size/2;
    c.save();c.translate(x,y-half);c.rotate(angle);c.translate(0,half);stamp(sheet,n,size,d);c.restore();
  }
  function wheelPose(t){
    if(t<.05||t>.58)return frame('boxing',2,.404,0,1,.12);
    if(t<.083||t>.508)return frame('motion',15,.413,-5,3);
    const i=t<.2?0:t<.342?1:2,d=i===1?-1:1;
    const q=sat((t-floorBeats[i]+.024)/(i===2?.14:.112));
    const s=Math.sin(q*Math.PI),turn=ease((q-.47)/.53);
    // Anchor the palm (atlas pixel 1305,655) throughout the pivot.
    c.translate(9,0);c.scale(d,1);
    if(q>.93){
      c.scale(.89,1);c.rotate(.12);
      c.translate(-20,5);stamp('motion',15,.413);
    }else{
      c.rotate(.05-(i===2?.42:.155)*s+.12*turn);
      c.scale(1-.36*turn,1);
      c.translate(-13,6);stamp('tech',7,.41);
    }
  }
  function cloudPose(a){
    const t=a.t,i=t<a.beats[1]-.052?0:t<a.beats[2]-.056?1:2;
    const q=t-a.beats[i];
    if(a.miss&&t>a.beats[a.beatC-1]+.072||t>.462)return frame('motion',7,.415,0,-6,.12);
    if(q<-.024)return i===1?frame('boxing',10,.427,0,-7,.13):frame('motion',7,.41,0,-6,-.18);
    const s=Math.sin(Math.PI*sat((q+.024)/.132)),tilt=a.pitch;
    if(i===2)frame('tech',5,.421,5+8*s,-18,tilt+.12-.26*s);
    else if(i===1)frame('boxing',11,.421,10+6*s,-4,tilt+.25-.22*s);
    else frame('motion',10,.423,2+6*s,-4,tilt+.75-.23*s);
  }
  function pose(f){
    if(f!==player||!f.a?.wheelC||!f.hp||f.stun>0)return;
    const a=f.a;
    c.save();at(f.x,f.y,f.z,a.dir);
    if(a.fromAir)cloudPose(a);else wheelPose(a.t);
    c.restore();return true;
  }
  function brush(x,y,h,k,u,v,width,col){
    c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h,k-width,u,v);
    c.quadraticCurveTo(h,k+width,x,y);c.fill();
  }
  // Back half of the brush circle travels behind the planted hand.
  // Uneven, interrupted bristles leave the stone visible between strokes.
  function wheelInk(t,front){
    const u=sat((t-.05)/.49),lift=ease((t-.31)/.11)*(1-ease((t-.42)/.10));
    c.globalAlpha*=Math.sin(u*Math.PI)**.63*(front?.75:.86);
    c.translate(5,-16-16*lift);c.scale(1,.22+.10*lift);
    c.rotate(t*21);
    for(let i=0;i<2;i++){
      c.rotate(Math.PI);
      const n=front?1:-1;
      brush(-116,7,-24,n*158,105,1,front?19:31,front?'#ffdc96':'#10292e');
      brush(-98,14,-4,n*174,114,1,6,front?'#fff5cd':'#81c0b5');
      if(softMotion)continue;
      brush(-105,10,-61,n*158,10,n*82,5,'#18352e');
      for(let j=0;j<6;j++){
        const x=74+j*9,y=-n*(13+(j*47%48));
        brush(x,y,x+7,y+n*8,x+13,y+n*18,2+j%3,front?'#fbe9bf':'#173e40');
      }
    }
  }
  function wake(a){
    const t=a.t,q=sat(t/(a.miss?a.beats[a.beatC-1]+.192:.54));
    const arc=Math.sin(t*21),tail=84+47*Math.sin(q*Math.PI);
    c.globalAlpha*=Math.sin(Math.PI*q)*.76;
    c.translate(-7,-57);c.rotate(a.pitch*.34);
    brush(-tail,-36+arc*12,-71,31,34,0,13,'#13383b');
    brush(-tail+8,-24+arc*12,-66,29,25,2,6,'#cbf3d9');
    brush(-tail+25,-33,-51,20,19,3,3,'#ffecbb');
    brush(-tail+20,26,-76,-8,2,9,5,'#173634');
    brush(-tail+18,20,-68,-5,9,8,2,'#d2eed0');
    // Forked wake narrows toward the waist as the final leg folds.
    for(let j=0;j<6;j++){
      const v=(t*4+.17*j)%1,x=-v*tail,y=16*Math.sin(6*v+arc)-j*3;
      brush(x-13,y-5,x,y,x+9,y,1.3+j%2,j%2?'#142e34':'#fcdfac');
    }
  }
  function fx(front){
    const p=player,a=p.a;
    if(a?.wheelC&&p.hp&&p.stun<=0){
      c.save();at(p.x,p.y,p.z,a.dir);
      if(!a.fromAir)wheelInk(a.t,front);
      else if(!front&&!softMotion)wake(a);
      c.restore();
    }
    if(!front)return;
    for(const e of ink){
      if(e.room!==scene||live<e.at)continue;
      const t=sat((live-e.at)/e.life),s=1-.58*(1-t)**3;
      c.save();at(e.x,e.y,e.z,e.d);c.globalAlpha*=(1-t)*.87;
      for(let i=0;i<(softMotion?3:10);i++){
        const r=s*(e.power?1.18:.91),x=r*(24+i*37%52),y=r*((i-5)*10+12*t);
        const tone=i%3?'#143034':'#f7d185';
        brush(x*.17,y*.2,x*.81,y*.38,x,y,i%3+2,tone);
        if(!softMotion)ellipse(x+3,y+1,1.9+i%3,.9+i%2,tone);
      }
      c.restore();
    }
  }
  return {start,act,combat,pose,fx,pre,reset};
})();
