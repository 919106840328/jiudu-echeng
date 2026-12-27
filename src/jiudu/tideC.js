// 隔岸听雷 / 贴水行舟. Input, charge scaling and qi belong to the host.
// A cast owns its contacts until the last ripple, even after a follow-up.
const tideC=(()=>{
  const echo='echocharge',skim='skimwave',delay=.45;
  const owns=k=>k===echo||k===skim;
  const sat=x=>clamp(x,0,1);
  function ease(t){t=sat(t);return t*t*(3-2*t)}
  let travelling=[],marks=[],owner,room,last;
  function reset(){
    travelling=[];marks=[];owner=null;room=null;last=-1;
  }
  function valid(){
    return owner===player&&room===scene&&live>=last&&player.hp>0;
  }
  function start(p,kind){
    if(!owns(kind))return;
    if(!valid())reset();
    owner=p;room=scene;last=live;
    const [wind,dur,,width,base]=data[kind];
    p.a={kind,t:0,dir:p.dir,style:adventureGrip.school.state.form,rank:schoolRank(),
      wind,dur,base,reach:kind===skim?516:464,width,
      rate:1,qi:false,ranged:true,leg:false,normal:false,sent:false,
      hit:new Set(),falls:new Set()};
    p.vx=0;p.combo=0;
    cue23('cloth',.31,kind===skim?1.18:.82);
    return true;
  }
  function bloom(x,y,d,type,life){
    marks.push({x,y,d,type,life,at:live});
    if(marks.length>22)marks.shift();
  }
  const eligible=f=>f.hp>0&&!f.gone&&!f.dying&&!f.held&&!f.flight&&!f.embed;
  function strike(w,f,shock=false){
    const a=shock?w.shock:w.a;
    if(!eligible(f)||a.hit.has(f.id))return false;
    a.hit.add(f.id);
    const hp=f.hp,x=f.x,y=f.y,z=f.z,hitStart=effects.length,dropStart=bits.length;
    hurtF(f,w.power,a,shock?120:w.low?106:28,shock?286:w.low?88:0,
          shock||w.low,w.d);
    if(f.hp>=hp&&!f.spar)return false;
    // The host normally accents the chest. Move only this contact's flash
    // and sparks to the ankle. Other simultaneous hits keep their anchors.
    if(w.low||shock){
      for(let i=hitStart;i<effects.length;i++){
        const e=effects[i];
        if(e.type==='hit'&&e.d===w.d&&e.x===x-9*w.d&&e.y===y){
          e.z=z+(w.low?12:26);e.color=w.low?mist:gold;
        }
      }
      for(let i=dropStart;i<bits.length;i++){
        const b=bits[i];
        if(b.x===x&&b.y===y-z-47&&b.color==='#fff1c1'){
          b.y=y-z-(w.low?12:26);b.color=w.low?mist:cream;
          b.vy=-abs(b.vy);
        }
      }
    }
    if(!w.marked){
      w.marked=true;
      if(typeof flow94!=='undefined')flow94.mark(w.low?'贴水行舟':'隔岸听雷');
    }
    if(shock)return true;
    if(w.low){
      bloom(f.x,f.y,w.d,'spray',.27);
      cue23('kick',.4,1.21);
    }else cue23('wood',.36,1.32);
    freeze=Math.max(freeze,w.low?.043:.036);
    return true;
  }
  function detonate(w){
    // Leave the ring on the street. Opponents pushed out of it escape;
    // a second opponent stepping into the marked spot can be launched.
    const a=w.a;
    w.shock={...a,indirect:true,hit:new Set()};
    let landed=false;
    for(const f of foes){
      if(!eligible(f)||f.z>55||((f.x-w.x)/73)**2+((f.y-w.y)/36)**2>1)continue;
      if(strike(w,f,true))landed=true;
    }
    bloom(w.x,w.y,w.d,'thunder',.38);
    cue23('slam',landed?.58:.32,.77);
    if(landed){
      freeze=Math.max(freeze,softMotion?.042:.074);
      if(!softMotion)kickCam(w.d,3.8,.10);
    }
  }
  function travel(w,step){
    const prev=w.x,d=w.d;
    w.x=clamp(w.x+d*Math.min(step,w.left),0,scene.width);
    w.left-=step;
    // Visit the leading edge once per body. A jump through the front
    // cannot be punished by the purely decorative wake on landing.
    const crossed=foes.filter(f=>eligible(f)&&!w.passed.has(f.id)&&
      (f.x-prev)*d>=-12&&(f.x-w.x)*d<=14&&abs(f.y-w.y)<=w.a.width);
    crossed.sort((f,g)=>(f.x-g.x)*d);
    for(const f of crossed){
      w.passed.add(f.id);
      if(f.z>(w.low?17:68))continue;
      if(!strike(w,f)||w.low)continue;
      w.x=f.x;w.y=f.y;w.primed=true;w.age=0;
      return true;
    }
    if(w.left>0&&w.x>0&&w.x<scene.width)return true;
    bloom(w.x,w.y,d,w.low?'spray':'fade',.2);
    return false;
  }
  function combat(p,a,dt){
    if(!owns(a.kind))return;
    if(p!==owner||!valid()){p.a=null;return true}
    a.t+=dt;
    if(!a.sent&&a.t+1e-8>=a.wind){
      a.sent=true;
      const low=a.kind===skim;
      const power=Math.round(a.base*(1+.06*tune(4)));
      const w={a,low,d:a.dir,x:p.x,y:p.y,left:a.reach,power,
        age:0,passed:new Set()};
      cue23('swing',.45,low?1.13:.76);
      if(travel(w,low?26:44))travelling.push(w);
      else reward(a);
    }
    if(a.t>=a.dur)p.a=null;
    return true;
  }
  function pre(dt){
    if(!owner)return;
    if(!valid()){reset();return}
    last=live;
    marks=marks.filter(m=>live-m.at<m.life);
    for(let i=travelling.length-1;i>=0;i--){
      const w=travelling[i];
      w.age+=dt;
      if(w.primed){
        if(w.age+1e-8<delay)continue;
        detonate(w);
      }else if(travel(w,dt*(w.low?710:584)))continue;
      travelling.splice(i,1);
      reward(w.a);
    }
  }
  // Paint in actor space for the hands and ground space for the moving
  // front. The footprint of the delayed impact uses its actual two radii.
  const ink='#102d3a',deep='#176170',jade='#53b7af',mist='#acf2dc',
    cream='#fff2ca',gold='#ecad4e',fire='#b34f2b';
  function at(x,y,d,ground=false){
    c.save();c.translate(proj(x,y),sightY(y));
    if(ground)c.scale((proj(x+1,y)-proj(x,y))*d,1);
    else c.scale(depth(y)*d,depth(y));
  }
  function stroke(col,n,x,y,...p){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(...p);
    c.strokeStyle=col;c.lineWidth=n;c.stroke();
  }
  function shard(col,x,y,u,v,r){
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+u*.44-r,y+v*.63,u+x,v+y);
    c.quadraticCurveTo(x+u*.58+r,y+v*.47,x,y);
    c.fillStyle=col;c.fill();
  }
  function pearl(x,y,s,t){
    c.save();c.translate(x,y);c.scale(s,s);
    c.rotate(softMotion?0:t*4.5);
    ellipse(0,0,22,22,'#1d617252');
    for(let i=0;i<2;i++){
      c.rotate(Math.PI);
      c.fillStyle=i?deep:ink;c.beginPath();c.moveTo(-26,12);
      c.bezierCurveTo(-19,4,-21,-21,2,-19);
      c.quadraticCurveTo(18,-18,19,-6);
      c.bezierCurveTo(7,-20,-12,-4,-1,2);
      c.quadraticCurveTo(-17,-2,-26,12);c.fill();
      stroke(mist,2,-20,1,-14,-21,2,-18,11,-14);
      stroke(ink,1,-24,-4,-21,-18,-9,-24,0,-23);
      ellipse(18,9,2,3,cream);
    }
    ellipse(0,0,14,14,fire);ellipse(0,0,12,12,gold);ellipse(-2,-2,9,10,cream);
    stroke('#ffe59a',2,14,6,9,13,2,17,-7,14);
    c.restore();
  }
  function lowWave(t,len=1){
    const rise=softMotion?1:1+.08*Math.sin(t*23);
    c.save();c.scale(len,rise);
    c.beginPath();c.moveTo(-95,3);
    c.bezierCurveTo(-47,-3,-34,-19,-7,-24);
    c.bezierCurveTo(14,-28,20,-7,7,-4);
    c.bezierCurveTo(-5,-1,1,-18,-15,-9);
    c.quadraticCurveTo(-23,4,-95,3);
    c.fillStyle=ink;c.fill();
    c.beginPath();c.moveTo(-86,2);
    c.bezierCurveTo(-56,-4,-10,-20,-6,-19);
    c.quadraticCurveTo(9,-20,9,-10);
    c.bezierCurveTo(-5,-23,-10,5,-86,2);
    c.fillStyle=jade;c.fill();
    c.beginPath();c.moveTo(-70,0);
    c.bezierCurveTo(-40,-1,-18,-15,-3,-8);
    c.quadraticCurveTo(8,-6,9,-2);c.quadraticCurveTo(-21,4,-70,0);
    c.fillStyle=mist;c.fill();
    stroke(cream,2.2,-59,-6,-19,-12,1,-39,12,-14);
    stroke(ink,1,-50,-14,-36,-13,-5,-35,7,-25);
    stroke(deep,1.5,-93,5,-64,3,-32,7,-12,4);
    stroke(cream,1.8,-39,0,-16,3,-5,-12,11,-1);
    if(!softMotion)for(let i=0;i<9;i++){
      const q=(i*.39+t*2.9)%1;
      ellipse(8-q*47,-14-15*Math.sin(Math.PI*q)+4*Math.cos(i*8),1+i%3,1.3,i%3?cream:jade);
    }
    c.restore();
  }
  function holdPose(p,t,low){
    const pull=ease(t/.18),size=.28+.56*ease(t/.72);
    const step=p.walking?pose(p):null;
    if(step){
      c.save();c.beginPath();c.rect(-69,-41,145,52);c.clip();
      c.translate(0,step[3]);stamp(step[0],step[1],step[2],step[4],7);c.restore();
      c.beginPath();c.rect(-69,-139,145,99);c.clip();
    }
    if(t<.055){stamp('motion',12,.412,1,7);return}
    const breath=softMotion?0:Math.sin(live*7);
    c.translate(0,-42);
    c.rotate((low?.09:-.095)*(1-pull)+.022*breath);
    c.translate(0,42);
    stamp('motion',low?5:13,.412,1,7);
    const x=low?2:-20,y=low?-55:-51;
    if(!softMotion){
      const q=t*1.6%1;
      c.save();c.globalAlpha*=Math.sin(q*Math.PI)*pull;
      stroke(mist,2,x-50+19*q,y+15,x-27,y+4,x-26,y+17,x,y);
      stroke(cream,1.2,x+51-29*q,y-25,x+21,y-20,x+26,y+5,x,y);
      c.restore();
    }
    if(low){
      c.save();c.translate(x+17,y+2);c.scale(size*.49,size*.62);lowWave(t);c.restore();
    }else{
      pearl(x,y,size,t);
      c.save();c.beginPath();c.moveTo(-31,-44);c.lineTo(-22,-42);c.lineTo(-17,-51);
      c.lineTo(-10,-47);c.lineTo(-10,-39);c.lineTo(-31,-39);c.closePath();c.clip();
      stamp('motion',13,.412,1,7);c.restore();
    }
  }
  function drawPose(p){
    if(p!==player||p.stun>0||p.dying||p.toss>0||adventureGrip.grip)return;
    const a=p.a,h=p.qiHold,hold=!a&&h?.charge;
    const kind=hold?h.kind:a?.kind;
    if(!owns(kind))return;
    const d=hold?p.dir:a.dir,t=hold?h.t:a.t,low=kind===skim;
    at(p.x,p.y,d);
    c.translate(0,-p.z);
    const rim=hold?0:t-a.wind;
    if(hold)holdPose(p,t,low);
    else if(low){
      const q=ease(t/a.wind);
      if(rim<.08){
        stroke(ink,3,-25,-57,20,-70,47,-25,19,-6);
        stroke(mist,1.6,-16,-55,19,-61,44,-27,15,-4);
      }
      stamp('motion',rim<-.053?5:rim<.064?15:rim<.15?2:1,.412,1,7);
      if(rim<0){
        c.save();c.translate(20+q*7,-47+44*q);c.scale(.54,.65);lowWave(t);c.restore();
      }else if(rim<.12){
        c.globalAlpha*=1-rim/.12;ellipse(19,0,14+rim*210,6,mist,false,2);
      }
    }else{
      const q=ease(t/a.wind);
      if(rim<-.049)stamp('motion',13,.412,1,7);
      else if(rim<.125){
        if(!softMotion){
          c.save();c.globalAlpha*=.25*(1-ease(rim/.09));c.translate(-7,1);
          stamp('motion',14,.412,1,7);c.restore();
        }
        stamp('hero',13,.417,1,7);
      }else stamp('motion',rim<.19?14:12,.412,1,7);
      if(rim<0)pearl(-21+65*q,-52-12*q,.83,t);
      else if(rim<.11){
        c.globalAlpha*=1-rim/.11;
        stroke(cream,2,16,-52,39,-60,46,-56,69,-63);
        stroke(jade,2,39,-74,55,-86,75,-74,84,-68);
      }
    }
    c.restore();
    return true;
  }
  function rune(q){
    const fill=ease(q);
    ellipse(0,0,73,36,'#35282448');
    ellipse(0,0,73,36,ink,false,1.7);
    ellipse(0,0,71,35,gold,false,1.2);
    c.save();c.scale(1,.49);
    if(!softMotion)c.rotate(q*2.7);
    for(let i=0;i<3;i++){
      c.rotate(Math.PI*2/3);
      stroke(ink,4,-66,2,-63,-28,-42,-57,-16,-62);
      stroke(cream,2.1,-66,-3,-56,-34,-48,-51,-25,-57);
    }
    const r=62-48*fill;
    ellipse(0,0,r,r,cream,false,1.4+fill*2);
    stroke(gold,2.7,r,2,r,-.71*r,-.4*r,-1.45*r,-.95*r,-.08*r);
    if(!softMotion)for(let i=0;i<8;i++){
      const a=i*2.39,y=72+4*Math.sin(i+q*7);
      ellipse(Math.cos(a)*y,Math.sin(a)*y,1.4,2+i%4,i%3?ink:gold);
    }
    c.restore();
  }
  function thunder(q,front){
    const lift=ease(q/.29),fade=1-ease((q-.25)/.75);
    c.globalAlpha*=fade;
    if(!front){
      ellipse(0,0,73*lift,36*lift,'#fff3be88');
      ellipse(0,0,26+56*q,12+29*q,cream,false,3);
      c.translate(0,-q*24);
      // Two forked, tapering brush strokes rise behind the silhouette.
      c.scale(1,.12+.88*lift);
      for(const d of [1,-1]){
        c.save();c.scale(d,d>0?1:.70);
        c.beginPath();c.moveTo(-2,2);
        c.quadraticCurveTo(17,-29,26,-67);
        c.lineTo(13,-63);c.lineTo(56,-130);c.lineTo(33,-78);
        c.lineTo(48,-84);c.lineTo(13,1);c.closePath();
        c.fillStyle=ink;c.fill();
        shard(deep,1,-2,67,-105,12);
        line(6,-2,34,-74,gold,7);line(33,-74,22,-70,gold,5);
        line(22,-70,48,-115,gold,4);
        line(4,-2,33,-74,cream,2);line(33,-74,22,-70,cream,1.8);
        line(22,-70,51,-118,cream,1.6);
        stroke(ink,1.4,19,-68,26,-82,34,-105,55,-123);
        stroke(cream,1.4,27,-58,42,-62,43,-55,74,-91);
        c.restore();
      }
      return;
    }
    c.translate(0,-q*19);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      shard(ink,-8,3,44*lift,-31*lift,13);
      shard(deep,-8,2,68*lift,-28*lift,12);
      shard(jade,0,-1,50*lift,-39*lift,6);
      shard(cream,4,-1,60*lift,-25*lift,5);
      if(!softMotion)for(let i=0;i<8;i++){
        const dx=(18+i*9)*lift,dy=(23+(i*49)%83)*lift;
        ellipse(dx,-dy,1.1+i%3,2+i%4,i%2?ink:gold);
      }
      c.restore();
    }
  }
  function fx(front){
    if(!owner||!valid())return;
    for(const w of travelling){
      at(w.x,w.y,w.d,true);
      if(w.primed){
        const q=sat(w.age/delay);
        if(front){
          const y=-52+43*ease(q/.42);
          pearl(0,y,.72-.33*q,w.age);
          if(q>.65)shard(cream,-1,1,7,-54*ease((q-.65)/.35),6);
        }else rune(q);
      }else if(!front){
        ellipse(-13,0,31,6,'#16384666');
        if(w.low)ellipse(-14,0,48,7,'#90efdb69');
      }else if(w.low)lowWave(w.age,.36+.64*ease(w.age/.103));
      else{
        const len=.21+.79*ease(w.age/.14);
        c.translate(0,-57-7*(1-ease(w.age/.09)));
        stroke(ink,7,-79*len,2,-45*len,0,-36,-13,-5,1);
        stroke(jade,3,-80*len,3,-44*len,0,-27,-14,-9,-5);
        stroke(cream,2,-94*len,-3,-30,-12,-29,-3,-8,-2);
        stroke(ink,2,-72*len,12,-55,6,-21,23,-7,14);
        pearl(0,0,1,w.age);
      }
      c.restore();
    }
    for(const b of marks){
      const q=sat((live-b.at)/b.life);
      at(b.x,b.y,b.d,true);
      if(b.type==='thunder')thunder(q,front);
      else if(front){
        c.globalAlpha*=1-q;
        if(b.type==='fade')c.translate(0,-57);
        const v=ease(q/.72);
        for(let i=0;i<(softMotion?3:8);i++){
          const dx=Math.cos(i*2.4),dy=1+Math.sin(i*2.4);
          shard(i%3===0?cream:i%3===1?jade:ink,dx*27*q,-7*dy*q,
            dx*36*v,-(9+20*dy)*v,3+i%4);
        }
      }
      c.restore();
    }
  }
  return {start,combat,pre,reset,pose:drawPose,fx,pending:()=>valid()&&travelling.length>0};
})();
