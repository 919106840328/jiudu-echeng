// 过早街 · 受力。脚底为原点。受力、回脚都由原游戏时钟驱动。
const impact10c=(()=>{
  const eligible=f=>f.role10==='boxer'||f.role10==='pole';
  const released=f=>f.held||f.flight||f.embed||f.exit21||f.dying||f.knock>0||f.z>1||f.hp<=0;
  const current=f=>{
    const r=f.weight10c;
    if(!r||!forge.modern()||released(f))return null;
    if(r.type==='guard')return f.a===r.guard?r:null;
    if(r.type==='slip')return !f.a&&!f.reacting?r:null;
    return f.reacting===r.ref&&!f.a?r:null;
  };
  function sound(r,a){
    if(a.foley10c)return;
    a.foley10c=true;r.sound=forge.foley();
    if(!r.sound)return;
    if(r.type==='guard'){
      tone(482,.052,'triangle',.064,224);noiseLayer(.045,3720,.058);
    }else if(r.type==='gut'){
      tone(96,.113,'sine',.135,42);cue23('knee',.18,.82);
    }else if(r.type==='leg'){
      cue23('wood',.16,.72);noiseLayer(.061,770,.065);
    }else{
      noiseLayer(.032,3160,.078);tone(252,.046,'triangle',.069,114);
    }
  }
  function hit(f,a,d,dmg,up,kd){
    if(!forge.modern()||!eligible(f)||!a?.fist10||!f.reacting||released(f)||up||kd||dmg<=0)return;
    const type=a.kind==='jab2'?'gut':a.leg?'leg':'face';
    const r=f.weight10c={type,d,t:0,ref:f.reacting,foot:type==='leg'?.138:type==='gut'?.096:.116};
    if(type==='gut'){
      // The belly folds over planted heels. No pull, lock-on or free stun.
      const gap=(f.x-player.x)*d;
      if(gap>=0)f.vx=d*Math.min(Math.abs(f.vx),14,Math.max(0,(71-gap)*5));
    }
    sound(r,a);
  }
  function block(f,a,d){
    if(forge.modern()){
      a.block10c=true;
      const r=f.weight10c={type:'guard',d,t:0,guard:f.a,foot:.088};
      sound(r,a);
    }
    return true;
  }
  function turn(p,from){
    if(!forge.modern())return;
    // Only the actual contact can be deflected. A simultaneous feint on
    // another line must not recoil or make a second noise.
    const f=foes.find(g=>eligible(g)&&g.x===from&&g.a?.crew10&&g.a.did&&!released(g));
    if(!f)return;
    const d=Math.sign(from-p.x)||p.dir;
    const r=f.weight10c={type:'guard',d,t:0,guard:f.a,foot:.074,span:Math.max(12,Math.abs(from-p.x)-23)};
    sound(r,p.a);
  }
  function air(a,t){
    if(!a.fist10||a.foley10c||a.fist10.sounded||a.block10c||a.hit.size||!forge.modern())return;
    if(t<a.wind+.109/a.rate&&t<a.dur)return;
    a.foley10c=true;
    if(forge.foley())cue23('swing',.115,a.leg?.88:1.24);
    // A near miss can ruffle a sleeve. No AI change, contact, or simulated hit.
    for(const f of foes){
      if(!eligible(f)||released(f)||f.a||f.reacting||f.stun>0||f.cargo||f.tactic71)continue;
      const dx=(f.x-player.x)*a.dir,dy=Math.abs(f.y-player.y);
      if(dx<17||dx>a.reach+23||dy>a.width+13)continue;
      f.weight10c={type:'slip',d:a.dir,t:0,foot:Infinity};break;
    }
  }
  function step(f,dt){
    // 借风 is the active defence available to every school in the trial.
    const a=f.a;
    if(a?.crew10&&a.read&&!a.deflect10c&&eligible(f)&&forge.modern()&&!released(f)){
      a.deflect10c=true;
      const d=-a.dir;
      const r=f.weight10c={type:'guard',d,t:0,guard:a,foot:.092,
        span:Math.max(15,Math.min(a.reach-8,(player.x-f.x)*a.dir-16))};
      sound(r,a);
    }
    if(!f.weight10c)return;
    const r=current(f);
    if(!r||(r.t+=dt)>(r.ref?r.ref.life:.18)){f.weight10c=null;return}
    if(r.t>=r.foot&&!r.planted){
      r.planted=true;
      if(r.sound&&forge.foley()){
        cue23('step',r.type==='leg'?.32:r.type==='gut'?.15:.23,f.role10==='pole'?.83:.94);
        if(f.role10==='pole')cue23('wood',.105,1.22);
      }
    }
  }
  // Only the hunched shoulder is nearer. All normal depth, immunity, wall,
  // direction, cooldown and grab warm-up checks remain in targetA.
  function lean(f,p){
    const r=current(f);
    return r?.type==='gut'&&p.dir===r.d&&r.t<.2?8:0;
  }
  const profiles={
    face:[[0,-1,0,-.09],[.035,-4,0,-.29],[.093,-6,-2,-.18],[.116,-5,0,-.13],[.17,-2,0,-.04],[.23,0,0,0]],
    gut:[[0,-1,0,.07],[.046,0,0,.27],[.096,1,0,.31],[.157,1,0,.22],[.23,0,0,.03]],
    leg:[[0,-1,0,.05],[.042,-6,-2,.19],[.09,-9,-4,.12],[.138,-5,0,-.1],[.18,-3,0,-.06],[.23,0,0,0]]
  };
  function body(f){
    const r=current(f);
    if(!r?.ref)return false;
    const [x,y,turn]=curve21(profiles[r.type],r.t),face=r.type==='face',leg=r.type==='leg';
    // The folded waist stays close above the feet. The rear heel is the
    // pivot on a high strike; a low kick first takes the lead foot off line.
    const s=softMotion?.52:1,h=leg?22:face?17:14;
    c.save();c.scale(-r.d,1);c.translate(x*s,y*s-h-f.z);c.rotate(turn*s);c.translate(0,h);
    stamp(face?'masks':'duel',rowA2(f)*4+(face?3:leg&&r.t<.138?1:0),sizeA2(f)*(face?.96:1),1,7,f);
    c.restore();return true;
  }
  function brace(f){
    const r=current(f);
    if(!r||r.ref)return r;
    c.save();
    const v=Math.sin(Math.PI*Math.min(1,r.t/.126))*(softMotion?.5:1);
    c.translate(r.d*v*1.5,0);c.rotate(r.d*(r.type==='slip'?.044:.083)*v);
    return r;
  }
  function finish(r){
    if(!r)return;
    const guard=r.type==='guard',leg=r.type==='leg',gut=r.type==='gut';
    if(!r.ref)c.restore();
    if(r.type==='slip')return;
    c.save();c.scale(r.d,1);
    const q=Math.min(1,r.t/.138);
    if(q<1){
      c.save();c.translate(guard?-(r.span||29):-12,guard?-66:leg?-34:gut?-52:-83);
      c.rotate(guard?-1.06:leg?.39:gut?.11:-.31);
      c.globalAlpha*=(1-q)*.86;
      const v=softMotion?.58:1,w=(1-(1-q)**3)*v;
      const x=6+14*w,b=21+30*w;
      poly([x,-2,b-9,-4,b,-3,b-14,0,x+4,2],guard?'#93602d':'#231c1b');
      poly([x-4,1,b-3,-3,x+9,1],guard?'#ffe2a1':'#fdf0ce');
      if(!softMotion){
        poly([x+4,3,b+9,6,b-8,7],guard?'#fff7db':'#503122');
        poly([b,-7,b+10*w,-10,b+3,-6],guard?'#fff7db':'#352823');
        poly([b-4,10,b+2,12,b+1,9],guard?'#dc9c47':'#382315');
      }
      c.restore();
    }
    if(!softMotion&&r.planted){
      const u=Math.min(1,(r.t-r.foot)/.085);
      c.globalAlpha*=.56*(1-u);
      c.translate(14+9*u,0);
      poly([-8,0,8,-2,24+13*u,-1,5,1],'#33241d');
      poly([5,-3,11+11*u,-5,8,-2],'#f6e6c3');
    }
    c.restore();
  }
  return {hit,block,turn,air,step,lean,body,brace,finish};
})();
