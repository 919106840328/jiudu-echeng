// 回澜 · 四式。All positions are in ground coordinates. Only the host
// applies damage, awards credit, resolves a parry or chooses an enemy move.
const tide94=(()=>{
  const moves=[
    {name:'引潮掌',keys:'W＋J',desc:'伸掌引回同排小兵，近身可接拳或擒拿。',rank:0},
    {name:'逆水行舟',keys:'波中 →＋K',desc:'气功打中后朝敌出腿追身，反向收步。',rank:1},
    {name:'回潮壁',keys:'W＋K',desc:'迎棍尖、飞踢或金羽架壁，挡实才反涌。',rank:1},
    {name:'双江汇流',keys:'引潮或行舟后 J',desc:'命中后松方向再按拳，追掌与回波夹击。',rank:2}
  ];
  const ready=i=>schoolRank()>=moves[i].rank;
  const liveFoe=f=>f&&f.hp>0&&!f.dying&&!f.gone&&!f.held&&!f.flight&&!f.embed;
  const water='#70d7cf',paper='#fff2ca',ink='#143744';
  const unit=v=>clamp(v,0,1);
  function ease(v){const x=unit(v);return x*x*(3-2*x)}
  const lockX=x=>clamp(x,27,scene.width-27);
  let link,drawIn,pending,bursts,waves,wait;
  function reset(){
    link=drawIn=pending=null;
    bursts=[];waves=[];wait=[0,0,0,0];
  }
  reset();
  function spray(x,y,d,big=false){
    bursts.push({x,y,d,big,start:live});
    if(bursts.length>9)bursts.shift();
  }
  function inLine(p,d,reach,width,chosen,chase=false){
    // A real beam briefly tips its target off the ground. Keep that
    // target eligible for the chase, even on the first frame of hitstop.
    const fits=f=>liveFoe(f)&&f.z<70&&(f.knock<=0||chase&&f===chosen)&&
      (f.x-p.x)*d>=-8&&(f.x-p.x)*d<=reach&&abs(f.y-p.y)<=width;
    if(fits(chosen))return chosen;
    return foes.filter(fits).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0];
  }
  function action(i,d){
    const wind=[.16,.205,.04,.135][i];
    return {tide94:i,kind:['drive','drive','still','drive'][i],style:2,rank:schoolRank(),t:0,
      dir:d,wind,dur:[.47,.485,.68,.51][i],rate:1,normal:false,leg:false,qi:false,
      reach:[211,87,0,108][i],width:[32,36,0,35][i],hit:new Set(),falls:new Set(),base:[12,23,0,18][i]};
  }
  function act(p,m){
    const k=m.k,v=m.dir;
    if(!v||!['KeyJ','KeyK'].includes(k)||m.qi||m.borrow!=null||m.pair||m.pursuit||
       p.z>0||p.stand||p.toss>0||p.chase?.until>live||p.qiHold||down.KeyL||heldQi||
       grappleState.input||adventureGrip.grip||hasWind(p)||targetA(true))return;
    if(clock-m.t>.295)return true;
    const wave=p.tideUntil>live;
    let i=-1,f,d=p.dir;
    if(k==='KeyJ'&&!v.x&&!v.y&&link&&live<link.end&&!wave&&liveFoe(link.f)){
      i=3;f=link.f;d=sign(f.x-p.x)||p.dir;
    }else if(v.y<0&&!v.x){
      if(k==='KeyJ'&&wave)return; // ordinary 踏浪掌 keeps priority
      i=k==='KeyJ'?0:2;
    }else if(k==='KeyK'&&v.x&&!v.y&&wave){
      i=1;d=v.x;
      f=inLine(p,d,353,56,p.tideFoe,true);if(!f)return;
    }
    if(i<0||!ready(i))return;
    const old=p.a,chain=i===3&&old===link?.source;
    if(old){
      if(chain){if(old.t<old.wind+.16)return false}
      else if(!normalOpenA(old)&&!(i===1&&old.ranged&&old.sent))return false;
    }
    if(live<wait[i])return true;
    if(old?.normal)reward(old);
    const a=action(i,d);
    a.x0=p.x;a.y0=p.y;a.target=f;
    if(i===1){
      a.approach=true;
      a.travel=clamp((f.x-p.x)*d-54,0,299);
      a.wind=.135+a.travel/1830;a.dur=a.wind+.23;
      a.row=clamp(f.y-p.y,-31,31);
      p.tideUntil=0;p.tideFoe=null;
    }
    if(i===3){
      a.travel=clamp((f.x-p.x)*d-56,0,45);
      a.row=clamp(f.y-p.y,-13,13);
    }
    p.a=a;p.vx=0;p.dir=d;p.combo=0;link=null;
    wait[i]=live+[.73,.54,1.15,.59][i];
    flow94.mark(moves[i].name);
    cue23('cloth',.33,i===2?.79:1.16);
    if(i===1)spray(p.x,p.y,-d);
    return true;
  }
  function pulse(x,y,toX,toY,owner,counter){
    const d=sign(toX-x)||-owner.dir;
    const a=action(counter?2:3,d);
    Object.assign(a,{kind:'wave',indirect:true,base:counter?19:13,echo94:true});
    const span=abs(toX-x);
    waves.push({a,x,y,x0:x,y0:y,toX,toY,elapsed:0,d,counter,life:clamp(span/810,.16,.50)});
    cue23('swing',.32,counter?.88:1.35);
  }
  function contact(a,f,power){
    if(!liveFoe(f)||a.hit.has(f.id))return false;
    a.hit.add(f.id);
    const hp=f.hp;
    hurtF(f,a.base,a,power,0,false,a.dir);
    if(f.hp>=hp)return false;
    spray(f.x,f.y,a.dir,a.tide94===3||a.echo94);
    cue23(a.echo94?'slam':a.tide94===1?'elbow':'jab',a.echo94?.38:.47,a.echo94?.95:1.13);
    freeze=Math.max(freeze,a.echo94?.062:.047);
    return true;
  }
  function land(p,a,f){
    const i=a.tide94,d=a.dir;
    if(!contact(a,f,[0,88,0,78][i]))return;
    if(!liveFoe(f))return;
    if(i===0&&!f.rank&&!f.boss&&f.z<12&&f.knock<=0){
      const gap=(f.x-p.x)*d;
      if(gap>55){
        const span=clamp((gap-55)/730,.105,.225);
        drawIn={f,x:f.x,y:f.y,d,tx:lockX(p.x+d*55),ty:p.y,start:live,span};
        f.vx=0;f.stun=Math.max(f.stun,span+.11);
      }
    }
    if((i===0||i===1)&&ready(3)&&abs(f.x-p.x)<=(drawIn?.f===f?215:146))
      link={source:a,f,end:live+.76};
    if(i===3){
      // Launch only after the palm did damage. The second volume travels
      // back from the far bank, with its own single-contact ledger.
      pulse(lockX(f.x+d*109),f.y,lockX(p.x-d*25),p.y,a,false);
    }
  }

  // Check the *same* committed line as the enemy, on its contact step.
  // A 1 ms guard lives only during this simulation step. Confirm the
  // attack actually reached the player before emitting the return current.
  function wall(p,a,dt){
    if(a.answered||pending||p.guard>0||a.t<a.wind||a.t>.50)return;
    for(const f of foes){
      const b=f.a;
      if(!liveFoe(f)||!b||b.hit||b.did||b.read||f.stun>0||b.t+dt<b.wind)continue;
      const rain=b.id==='rain';
      if(!rain&&(f.x-p.x)*a.dir< -8)continue;
      const aligned=b.form3&&(rain||b.id==='ram'||b.id==='wheel')?
        b.t+dt<b.wind+b.move.active&&streetBattle.touches3(f,p,b,true):
        (b.feet09?.stick||b.feet09?.shade)&&alleyFeet.wouldHit(f,p);
      if(aligned){pending={f,b,a};break}
    }
    if(!pending){
      const e=effects.find(e=>e.type==='feather'&&!e.spent&&e.d===-a.dir&&
        abs(e.x+e.d*344*dt-p.x)<=23&&abs(e.y+e.slope*344*dt-p.y)<=21);
      if(e)pending={e,a};
    }
    if(pending)p.guard=.001;
  }
  function post(){
    if(!pending)return;
    const {a,b,f,e}=pending;pending=null;
    const p=player;
    if(p.guard===.001)p.guard=0;
    if(p.a!==a||!(e?.spent||b?.hit||b?.did))return;
    a.answered=true;a.dur=a.t+.24;
    const d=f?sign(f.x-p.x)||a.dir:a.dir;
    const to=lockX(p.x+d*clamp(f?abs(f.x-p.x)+18:297,57,465));
    pulse(p.x+d*16,p.y,to,f?.y??p.y,a,true);
    spray(p.x+d*22,p.y,d,true);
    freeze=Math.max(freeze,.065);cue23('wood',.4,1.44);
  }
  function pre(dt){
    if(link&&(live>=link.end||!liveFoe(link.f)||player.stun>0||player.z>0||
      player.a&&player.a!==link.source||adventureGrip.grip||player.toss>0||player.qiHold))link=null;
    if(drawIn){
      const b=drawIn,f=b.f,q=unit((live-b.start)/b.span);
      if(!liveFoe(f)||f.rank||f.boss||f.knock>0||f.z>0||player.stun>0||f.a||abs(f.vx)>1)drawIn=null;
      else{
        f.x=mix(b.x,b.tx,ease(q));f.y=mix(b.y,b.ty,ease(q));
        if(q>=1)drawIn=null;
      }
    }
    for(const w of waves){
      const prev=w.x;
      w.elapsed+=dt;
      const u=unit(w.elapsed/w.life);
      w.x=mix(w.x0,w.toX,u);w.y=mix(w.y0,w.toY,u);
      for(const f of foes){
        if(!liveFoe(f)||f.z>=71||abs(f.y-w.y)>31||f.x<Math.min(prev,w.x)-19||f.x>Math.max(prev,w.x)+19)continue;
        contact(w.a,f,118);
      }
    }
    waves=waves.filter(w=>w.elapsed<w.life);
    bursts=bursts.filter(b=>live-b.start<.35);
  }
  function combat(p,a,dt){
    if(a.tide94==null)return;
    a.t+=dt;
    const i=a.tide94;
    if(i===2)wall(p,a,dt);
    else{
      if(a.travel!=null&&!a.stop&&a.t<=a.wind+dt){
        const steer=Number(!!down.KeyD)-Number(!!down.KeyA);
        if(i===1&&steer===-a.dir){
          a.stop=true;a.wind=a.t;a.dur=a.t+.21;spray(p.x,p.y,-a.dir);
        }else{
          const q=ease(a.t/a.wind);
          if(i===1&&liveFoe(a.target)){
            // Follow only the original foe, with a bounded allowance
            // for the wave's knockback. Walking back still brakes it.
            const goal=clamp((a.target.x-a.x0)*a.dir-54,0,338);
            a.travel+=clamp(goal-a.travel,-245*dt,245*dt);
          }
          p.x=lockX(a.x0+a.dir*q*a.travel);
          p.y=clamp(a.y0+a.row*q,scene.min,502);
        }
      }
      if(!a.sent&&a.t>=a.wind){
        a.sent=true;
        const f=inLine(p,a.dir,a.reach,a.width,a.target,i===1||i===3);
        if(f){a.contactFoe=f;land(p,a,f)}
        cue23('swing',.29,1.07);
      }
    }
    if(a.t>=a.dur)p.a=null;
    return true;
  }
  function hint(){
    if(link&&ready(3))return '松开方向再按 J　·　双江汇流';
    if(player.a?.tide94===1)return '按反方向可提前收步';
    if(player.tideUntil>live&&ready(1))return 'J 踏浪掌　·　朝对手按方向＋K 追身';
  }

  // Hand-drawn, tapered tongues of water. The tail and light edge
  // follow the casting hand and the actual moving pulse.
  function curl(x,y,w,h,d,phase,wall=false){
    c.save();c.translate(x,y);c.scale(d,1);
    if(wall){c.rotate(-Math.PI*.5);c.scale(1,-1)}
    const lift=1+.07*Math.sin(phase*Math.PI*2);
    c.scale(1,lift);
    // A broad dry-brush wash underneath, then the narrow lap of the crest.
    c.beginPath();c.moveTo(w*.08,h*.08);
    c.bezierCurveTo(w*.53,h*.16,w*.68,-h*1.36,w*.93,-h*.79);
    c.quadraticCurveTo(w*1.09,-h*.29,w*.97,-h*.11);
    c.quadraticCurveTo(w*.86,-h*.53,w*.76,-h*.19);
    c.quadraticCurveTo(w*.61,h*.32,w*.08,h*.08);
    c.fillStyle='#38767961';c.fill();
    for(let i=0;i<3;i++){
      const n=[1,.77,.42][i],z=h*n;
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(w*.44,z*.37,w*.58,-z*1.24,w*.91,-z*.84);
      c.bezierCurveTo(w*1.07,-z*.57,w*.98,-z*.08,w*.86,-z*.22);
      c.quadraticCurveTo(w*.98,-z*.61,w*.83,-z*.54);
      c.bezierCurveTo(w*.72,-z*.48,w*.52,z*.36,0,0);
      c.fillStyle=[ink,'#368f94','#a1edd2'][i];c.fill();
    }
    c.beginPath();c.moveTo(w*.09,0);c.bezierCurveTo(w*.46,h*.13,w*.72,-h*1.09,w*.91,-h*.70);
    c.bezierCurveTo(w*.99,-h*.49,w*.96,-h*.28,w*.90,-h*.27);
    c.strokeStyle=paper;c.lineWidth=1.65;c.stroke();
    c.beginPath();c.moveTo(w*.41,-h*.33);c.quadraticCurveTo(w*.73,-h*1.23,w*.88,-h*.94);
    c.moveTo(w*.15,h*.13);c.quadraticCurveTo(w*.41,h*.21,w*.59,-h*.03);
    c.strokeStyle=ink;c.lineWidth=1.1;c.stroke();
    if(!softMotion)for(let j=0;j<7;j++){
      const q=(j*.37+phase)%1;
      ellipse(w*(.79+.26*q),-h*(.73+.43*Math.sin(q*Math.PI)+.15*Math.sin(j*2)),1.3+j%3,1.3,j%2?paper:water);
    }
    c.restore();
  }
  function pose(f){
    const a=f.a;
    if(f!==player||a?.tide94==null)return;
    const i=a.tide94,t=a.t,u=unit(t/a.wind),edge=t-a.wind;
    c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(depth(f.y)*a.dir,depth(f.y));
    if(i===1&&!softMotion&&edge<.08){
      for(let j=1;j<=2;j++){
        c.save();c.translate(-j*clamp(abs(f.x-a.x0)*.24,0,30),1);c.globalAlpha=.23/j;
        stamp('motion',2,.41,1,7);c.restore();
      }
    }
    c.rotate(i===1?.06:i===0?-.048*Math.sin(Math.PI*u):0);
    if(i===0)stamp('motion',u<.55?12:edge<.10?14:13,.415,1,7);
    else if(i===1)stamp('motion',u<.31?1:edge<.08?2:14,.414,1,7);
    else if(i===2)stamp(a.answered?'hero':'motion',a.answered?13:t<.13?12:13,.414,1,7);
    else if(u<.55)stamp('motion',1,.415,1,7);
    else stamp('hero',edge<.21?13:4,.418,1,7);
    c.restore();return true;
  }
  function fx(front){
    const p=player,a=p.a,i=a?.tide94,d=a?.dir||p.dir,x=proj(p.x,p.y),y=sightY(p.y);
    c.save();
    if(!front){
      if(i===1){
        const from=proj(a.x0,a.y0),fade=unit((a.dur-a.t)/.22);
        c.save();c.globalAlpha*=fade;
        curl(from,y-6,abs(x-from)+26,33,d,a.t*2);
        c.restore();
      }
      if(i===3||i===2)ellipse(x,y,48,9,'#73eef2a3',false,2);
      for(const w of waves)ellipse(proj(w.x,w.y),sightY(w.y),34,7,'#96ede566');
    }else{
      if(i===0){
        const target=a.sent?a.contactFoe?.x:inLine(p,d,a.reach,a.width)?.x;
        const reach=target==null?a.reach:abs(proj(target,p.y)-x);
        const q=ease(a.t/a.wind),fade=1-ease((a.t-.29)/.14);
        const w=Math.max(reach-15,32)*q;
        if(w>3&&fade){
          c.save();c.globalAlpha*=fade;
          curl(x+d*(w+19),y-51,w,27,-d,1-a.t*2);
          c.restore();
        }
      }
      if(i===2){
        c.save();c.globalAlpha*=unit((a.dur-a.t)/.16);
        curl(x+d*34,y-3,119*ease(a.t/.10),40,d,a.t*2,true);
        c.restore();
      }
      if(i===3&&a.t<.33)curl(x+13*d,y-54,81*ease(a.t/.135),28,d,a.t*2);
      for(const w of waves)curl(proj(w.x,w.y)-w.d*81,sightY(w.y)-29,88,w.counter?74:58,w.d,w.elapsed*3);
      for(const b of bursts){
        const q=unit((live-b.start)/.35);
        c.save();c.translate(proj(b.x,b.y),sightY(b.y)-48);c.scale(b.d,1);c.globalAlpha*=1-q;
        for(let j=0;j<(softMotion?3:12);j++){
          const dx=Math.cos(j*2.39),dy=Math.sin(j*2.39);
          const r=6+q*(b.big?85:55)*(1-.11*(j%4));
          line(dx*r*.65,dy*r*.65,dx*r,dy*r,j%3?water:paper,3-j%3);
        }
        c.restore();
      }
    }
    c.restore();
  }
  return {moves,reset,pre,post,act,combat,pose,fx,hint};
})();
