// 晒衣巷 · 铁杆教头。一个撤步试拳，接一记锁线的直刺和一次反向抡扫。
// Use the original damage, high guard, dodge, grab and opening paths.
// The trial adds a low block after repeated kicks and a two-beat counter.
const alleyElite=(()=>{
  const host=streetBattle;
  const baitTime=.58;
  const turns=['hook','anvil','hook','wheel'];
  const cap=x=>clamp(x,0,1);
  const smooth=x=>cap(x)**2*(3-2*cap(x));
  const inside=x=>clamp(x,35,scene.width-35);
  const eligible=f=>alley09.round===1&&f?.rank==='elite'&&f.kind==='stick'&&!f.boss&&
    !f.spar&&!f.schoolDummy&&!f.gone&&!f.dying&&f.hp>0&&!f.held&&!f.embed&&!f.flight;
  let records=new WeakMap();
  function reset(){records=new WeakMap()}
  function record(f){
    let s=records.get(f);
    if(!s){
      s={brace:null,low:null,kickAt:-10,opening:0,clack:-10,turn:-10,breakAt:-10};
      records.set(f,s);
    }
    return s;
  }

  // exposeH can run inside hurtF, on the last active frame of a form,
  // or before the director hands over a frame. Announce each window once.
  function observe(f,s,why){
    if(!host.open(f))return;
    s.brace=s.low=null;
    if(f.opening===s.opening)return;
    s.opening=f.opening;
    s.breakAt=live;
    s.missed=(why||f.exposedBy||'').includes('落空');
    s.struck=null;
    if(s.missed)cue23('step',.32,.68);
    if(why)f.exposedBy=why;
    alley09.breakAt(f,why||f.exposedBy||'棍招落空');
  }
  function tick(){
    if(alley09.round!==1)return;
    for(const f of foes)if(eligible(f)&&host.open(f))observe(f,record(f));
  }
  const lowKick=a=>a?.normal&&!a.counter&&!a.rush&&!a.fromAir&&
    (a.kind==='kick'||a.kind==='backheel');
  const straight=a=>a&&!a.counter&&!a.rush&&['jab','jab2','hammer'].includes(a.kind);
  // Only a second landed kick into a real opening can earn this response.
  // Never look at a pending attack or the player's buttons. The low guard
  // is committed for a bounded time, including a single advancing riposte.
  function guarding(f,s){
    return !!s.low&&(!!f.roll||live<s.low.until||(!!f.a?.shin09&&f.a.t<f.a.wind));
  }
  function checkLeg(f,a,s){
    a.blocked=true;
    player.combo=0;
    player.vx=f.dir*154;
    s.checkedAt=live;
    s.clack=live;
    freeze=Math.max(freeze,.052);
    cue23('wood',.47,.84);
    cue23('cloth',.17,1.31);
    if(!softMotion)kickCam(f.dir,2.4,.08);
    // Keep his existing clock. Repeated contact cannot restart this guard.
    burst(f.x+31*f.dir,f.y-65,'#ffcc7e',softMotion?3:7,99);
  }
  function lowStep(f,p,s,dt){
    const low=s.low;
    if(f.roll){
      host.teacher3(f,p,dt);
      if(!f.roll){
        // The same grounded frame that finishes a mountain strike sets
        // the tip on the stones, then lifts to the ready frame for ram.
        low.until=live+1.55;
        f.cd=.63;
        f.coolPose3='anvil';f.recover3=live+f.cd+.025;
        cue23('wood',.24,.65);
      }
      return;
    }
    physics(f,dt);
    f.x=inside(f.x);f.y=clamp(f.y,scene.min,502);f.wallKick=false;
    const dx=(p.x-f.x)*f.dir,dy=p.y-f.y;
    if(live>=low.until||dx< -9||dx>185){
      s.low=null;
      return;
    }
    if(f.cd>0||host.busy3()||foes.some(g=>g!==f&&g.a&&!g.dying))return;
    if(abs(dy)>18||dx>158){
      host.moveCloser3(f,p,dt,80,87);
      return;
    }
    host.begin3(f,p,'ram');
    const a=f.a;
    a.shin09=true;
    a.move={...a.move,wind:.50};
    a.wind=a.move.wind;a.dur=a.wind+a.move.active;
    low.until=live+a.wind;
    if(low.turn){
      a.hook09=a.lowTurn09=true;
      a.move.second=.74;
      a.dur=a.wind+a.move.second+host.strokes3.wheel.active;
      cue23('cloth',.23,.72);
    }
  }

  function before(f,a,dmg){
    if(!eligible(f)||!a||dmg<=0||live<f.patrolSafe||!host.groundH(f)||host.open(f))return;
    if((player.x-f.x)*f.dir< -5)return;
    const s=record(f);
    if(lowKick(a)&&guarding(f,s)){
      checkLeg(f,a,s);
      return true;
    }
    if(!straight(a))return;
    // Leave the actual block to the host. A jab into the waiting staff
    // releases the trap early. No qi, award or second contact is invented.
    if(host.raisedStaff(f)){
      s.clack=live;
      if(s.brace&&!s.brace.bitten){
        s.brace.bitten=true;
        f.cover=Math.min(f.cover,live+.15);
      }
    }
  }
  function after(f,a,loss){
    if(!eligible(f)||!(loss>0))return;
    const s=record(f);
    s.brace=null;
    // The host clears roll on damage before returning here.
    const punch=s.low&&host.groundH(f)&&straight(a);
    const kick=lowKick(a),second=kick&&f.roll&&live-s.kickAt<1.6;
    s.kickAt=kick?live:-10;
    // Only a second cycle of real knockdowns after a low block earns
    // the returning end. Decide while falling, not on the next keypress.
    s.low=second?{until:0,turn:live-(s.checkedAt??-10)<4.4}:null;
    if(!kick)s.checkedAt=-10;
    if(punch)host.exposeH(f,'挑棍破势');
    observe(f,s);
  }

  // Half a step away, with the original guard pose and no attack hitbox.
  // Holding a lane too far from the player would give away a free opening.
  function invite(f,p,s){
    f.dir=sign(p.x-f.x)||f.dir;
    f.vx=0;f.walking=false;
    const travel=clamp(98-abs(p.x-f.x),7,19);
    s.brace={at:live,x:f.x,to:inside(f.x-travel*f.dir),dir:f.dir,bitten:false};
    f.cover=live+baitTime;
    s.clack=-10;
    host.state.nextTell=Math.max(host.state.nextTell,f.cover);
    cue23('cloth',.22,.82);
    cue23('wood',.27,1.27);
  }
  function braceStep(f,p,s){
    const b=s.brace;
    f.dir=b.dir;
    f.x=mix(b.x,b.to,smooth((live-b.at)/.32));
    if(live<f.cover)return;
    s.brace=null;
    f.cover=0;
    // No swivelling to catch a player already behind him. The lane is
    // now fixed through both beats, even when the second spans both sides.
    host.begin3(f,{x:f.x+b.dir*Math.max(0,(p.x-f.x)*b.dir),y:f.y},'ram');
    const a=f.a;
    a.hook09=true;
    a.reply=b.bitten;
    const wind=b.bitten?.50:.60;
    // A private copy enables the native two-beat contact rules for this thrust.
    a.move={...a.move,wind,second:.74,hit:10};
    a.wind=wind;
    a.dur=wind+a.move.second+host.strokes3.wheel.active;
    host.state.nextTell=Math.max(host.state.nextTell,live+wind+.13);
  }
  function form(f,p,s,dt){
    const a=f.a,first=a.hook09&&!a.beat;
    // The evade endpoint was computed from this exact staff position.
    // Leaving even the last lunge active would carry him past the counter.
    if(a.id==='ram'&&a.read){
      host.exposeH(f,'借风破势');
      host.teacher3(f,p,dt);
      observe(f,s);
      return;
    }
    if(a.hook09)f.y=a.row;
    if(a.beat&&!a.read&&!a.coil09&&a.wind-a.t<=.35){
      a.coil09=true;
      cue23('step',.24,.81);
      cue23('cloth',.21,1.26);
    }
    if(a.shin09&&!a.lowTurn09&&a.t+dt>=a.wind)s.low=null;
    if(a.lowTurn09&&a.beat&&(a.read||a.wind-a.t<.055))s.low=null;
    host.teacher3(f,p,dt);
    if(first&&f.a===a&&a.beat){
      // stepForm3 has finished the first hit and reset the contact flags.
      // Keep that clock. Change to the original reverse wheel frames and
      // the wheel's bilateral collision, with a fresh, visible preparation.
      const m=a.move;
      a.id='wheel';
      if(a.lowTurn09){
        a.shin09=false;
        if(s.low)s.low.until=live+a.wind-a.t-.055;
        cue23('wood',.29,.95);
      }
      const wheel=host.strokes3.wheel,wind=m.wind+m.active-wheel.active;
      a.move={...wheel,wind,second:a.wind-wind,reach:92,lane:33,step:0};
      a.from=a.to=f.x;
      a.reply=false;
      a.connected=false; // even after taking the jab, evading the sweep pays
      s.turn=live;
      cue23('cloth',.31,1.13);
      host.state.nextTell=Math.max(host.state.nextTell,live+.37);
    }
    observe(f,s,a.hook09&&!a.read&&a.beat?'回扫落空':null);
  }
  function think(f,p,dt){
    if(!eligible(f)||dojo||f.a&&!f.a.form3)return false;
    const s=record(f);
    if(f.a){
      s.brace=null;
      form(f,p,s,dt);
      return true;
    }
    if(s.low&&!host.open(f)){
      lowStep(f,p,s,dt);
      return true;
    }
    if(f.roll||f.reply||f.stun>0||f.knock>0||f.z>0||host.open(f)||f.recover3>live){
      if(s.brace){s.brace=null;f.cover=0}
      host.teacher3(f,p,dt);
      observe(f,s);
      return true;
    }
    physics(f,dt);
    f.x=inside(f.x);f.y=clamp(f.y,scene.min,502);f.wallKick=false;
    if(s.brace){
      braceStep(f,p,s);
      return true;
    }
    const id=turns[f.turn3%turns.length],m=host.strokes3[id];
    const range=id==='hook'?132:m.reach+m.step-10;
    if(f.cd<=0&&!host.busy3()&&abs(p.x-f.x)<range&&abs(p.y-f.y)<19){
      f.turn3++;
      if(id==='hook')invite(f,p,s);
      else host.begin3(f,p,id);
    }else host.moveCloser3(f,p,dt,76,Math.min(70,range-19));
    return true;
  }
  function note(f){
    if(!eligible(f)||host.open(f))return '';
    const s=records.get(f),a=f.a;
    if(s?.low&&f.z<2){
      if(f.knock>0)return '起身护腿';
      if(s.low.turn)return a?.beat?'护腿回扫':'护腿接回扫';
      return a?.shin09?'伏棍反刺':'伏棍护腿 · J破';
    }
    if(a?.shin09)return '伏棍反刺';
    if(!host.groundH(f)||f.stun>0)return '';
    if(s?.brace)return s.brace.bitten?'架住 · 要反刺':'撤步架棍 · K破';
    if(a?.hook09){
      if(a.read)return '借风截棍';
      if(a.beat)return '回马横扫';
      return '直刺接回扫';
    }
    return '';
  }

  // 纸上留锋。The guard and return strokes share the same staff-end
  // registration as ironPose3. Never draw an extra damage lane.
  const wash='#281923a3',red='#bf4928de',ochre='#f3ad50',paper='#fff0bb';
  function stroke(x,y,cx,cy,u,v,w,color){
    const norm=w/(Math.hypot(u-x,v-y)||1),dx=(v-y)*norm,dy=(x-u)*norm;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(cx+dx,cy+dy,u,v);
    c.quadraticCurveTo(cx-dx*.65,cy-dy*.65,x,y);
    c.fillStyle=color;c.fill();
  }
  function glint(x,y,r){
    ellipse(x,y,r*.84,r*.84,'#5d311ea8');
    stroke(x-r*1.6,y,x,y,x+r*1.6,y,r*.66,ochre);
    stroke(x,y-r*1.65,x,y,x,y+r*1.65,r*.68,paper);
  }
  function ground(f){
    if(!eligible(f)||!host.groundH(f))return;
    const s=records.get(f),a=f.a;
    if(!s)return;
    if(s.brace&&!softMotion){
      // A receding dry brush follows the sliding foot, with no red tell.
      const q=cap((live-s.brace.at)/baitTime);
      c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(f.dir*depth(f.y),depth(f.y));
      c.globalAlpha*=Math.sin(q*Math.PI)*.82;
      stroke(-32,2,-22,10,26+q*28,4,9,wash);
      stroke(-24,4,1,8,32+q*29,3,2.4,'#ddb57d');
      stroke(-36,1,-2,7,26+q*22,2,1.3,paper);
      c.restore();
    }
    if(!a?.hook09||!a.beat||a.read)return;
    // At the turn the rear half of the same host warning becomes live.
    // These two split nibs point out that both sides need clearance.
    const y=a.row,x=proj(a.to,y),m=a.move;
    const q=softMotion?1:smooth(1-(a.wind-a.t)/.56);
    c.save();c.translate(x,sightY(y));c.scale(a.dir,1);
    for(const d of [-1,1]){
      const world=clamp(a.to+a.dir*d*(m.reach+(d>0?7:0)),15,scene.width-15);
      const edge=abs(proj(world,y)-x),n=edge*(.6+.4*q);
      if(n<21)continue;
      c.save();c.scale(d,1);
      const h=m.lane;
      stroke(n-25,d*(h-5),n-2,d*(h-2),n-1,d*3,6,wash);
      stroke(n-28,d*(h-6),n-3,d*(h-2),n-1,d*3,3.8,ochre);
      stroke(n-16,d*(h-4),n-2,d*(h-2),n-1,d*3,1.6,paper);
      c.restore();
    }
    c.restore();
  }
  function ironGuard(s){
    const q=softMotion?.8:cap((live-s.brace.at)/baitTime);
    const press=softMotion?0:Math.sin(q*Math.PI);
    const rebound=softMotion?0:1-cap((live-s.clack)/.17);
    const x=53+3*press,y=-59;
    // Use the staff fittings as the origin of the glint, not the actor's head.
    stroke(13,-52,32,-60,x,y,6,wash);
    stroke(9,-52,39,-60,x,y,2.4,ochre);
    glint(x,y,4+press*2+rebound*4);
    if(!softMotion){
      const size=20+27*press;
      stroke(x-7,y+16,x+size*.46,y-2,x-14,y-28,4,red);
      stroke(x-5,y+14,x+size*.5,y-3,x-12,y-26,1.6,paper);
      for(let i=0;i<4;i++){
        const t=(q+i*.26)%1;
        ellipse(x+24*t,y-28*t+(i-1)*7,2.1*(1-t),1.2*(1-t),i%2?ochre:wash);
      }
    }
  }
  function returnBrush(a,s){
    const left=a.wind-a.t;
    // The original atlas has a planted low end, then the end crosses the
    // back, then the arm straightens. A narrow thread bridges those cuts.
    if(softMotion){
      if(left>.35)glint(89,-18,4);
      else if(left>.06)glint(-51,-98,5);
      return;
    }
    const turn=live-s.turn;
    if(turn<.22){
      const t=cap(turn/.22);
      c.globalAlpha*=1-t;
      stroke(86,-65+45*t,110,-32,88,-18,10,wash);
      stroke(86,-66+45*t,111,-32,88,-18,5,ochre);
      stroke(86,-60+42*t,109,-28,88,-18,1.7,paper);
    }else if(left>.06){
      const q=cap((.42-left)/.36),load=smooth(q);
      c.globalAlpha*=Math.sin(q*Math.PI);
      stroke(89-88*load,-17-16*load,9,-14,-56,-99,13,wash);
      stroke(89-88*load,-17-16*load,8,-13,-56,-99,5.3,red);
      stroke(89-88*load,-17-16*load,6,-13,-56,-99,1.8,paper);
      stroke(53-52*load,-16-10*load,-4,-11,-62,-94,2,ochre);
    }else{
      const t=cap((.06-left)/.15);
      c.globalAlpha*=Math.sin(t*Math.PI);
      // A dry fork behind the elbow trails the warm, native cutting edge.
      stroke(-89+66*t,-83,-69,-104,-24,-94,11,wash);
      stroke(-87+62*t,-85,-65,-105,-23,-94,4,ochre);
      for(let i=0;i<6;i++){
        const x=-51-(18+6*i)*t,y=-98+(i*11%21-8)*t;
        ellipse(x,y,2.7-i*.23,1.6,i%2?wash:ochre);
      }
    }
  }
  // A low bronze crescent at the shin distinguishes the leg catch from
  // the vertical chest-high guard, including the instant he gets up.
  function shinGuard(f,s){
    const prone=f.knock>0,planted=!prone&&!f.roll&&(!f.a||f.a.shin09&&f.a.t<.15);
    const age=live-s.clack;
    const rebound=softMotion?(age<.135?.45:0):1-cap(age/.21);
    const lift=prone?0:1;
    // A checked kick is high in this atlas. Lift the actual ferrule
    // through the boot, while leaving its thin low crescent as the tell.
    if(rebound&&!prone&&!f.roll){
      c.save();
      const tip=32+3*rebound,h=-60-12*rebound;
      c.globalAlpha*=softMotion?.82:Math.min(1,1.8*rebound);
      if(!softMotion){
        stroke(71,-13,70,-54,tip,h,11,wash);
        stroke(70,-14,68,-53,tip,h,5.6,red);
        stroke(71,-17,64,-53,tip,h,2,paper);
        for(let i=0;i<5;i++){
          const d=(1-rebound)*(i*3+15);
          stroke(tip+3,h,tip+6+d,h-6,tip+10+d,h+(i-3)*d*.55,2.1,i%2?paper:ochre);
        }
      }
      glint(tip,h,4.2+rebound*4);
      c.restore();
    }
    const y=planted?-11:-9-14*lift,x=(planted?68:35)+6*rebound;
    c.save();c.translate(x,y);
    stroke(-25,7,5,12,16,-14,12,wash);
    stroke(-26,5,6,11,16,-14,5.1,ochre);
    stroke(-18,6,7,9,16,-15,2.2,paper);
    stroke(-16,10,7,14,20,-7,2.4,red);
    glint(9,-3,3.8+rebound*4);
    if(s.low.turn){
      stroke(-35,3,7,10,19,-27,6,wash);
      stroke(-30,4,8,7,18,-28,3.5,red);
      stroke(-18,4,10,5,18,-27,1.3,paper);
      glint(17,-23,3.3);
    }
    c.restore();
  }
  function front(f){
    if(!eligible(f)||f.z>2)return;
    const s=records.get(f),a=f.a;
    if(!s)return;
    if(!s.brace&&!s.low&&!a?.hook09&&!(host.open(f)&&live-s.breakAt<.31))return;
    c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(f.dir*depth(f.y),depth(f.y));
    if(host.open(f)){
      // The director owns the break burst and sound. Only wick a little
      // pigment off the lowered tip once the player can actually grab.
      const q=cap((live-s.breakAt)/.31);
      if(s.struck&&!softMotion){
        const t=1-(1-q)**2;
        c.globalAlpha*=1-q;
        for(let i=0;i<5;i++){
          const side=i%2?1:-1;
          const x=18+side*(21+6*i)*t,y=-60-(13+4*i)*t+q*q*71;
          stroke(x,y,x+side*5,y+q*7,x+side*9,y+q*12-3,3-i*.32,i%2?paper:ochre);
        }
      }else if(!f.reacting&&!softMotion){
        c.globalAlpha*=1-q;
        stroke(15+35*q,-38+29*q,54,-38,56,-7,7,wash);
        stroke(20+30*q,-38+29*q,57,-38,56,-7,2.5,ochre);
      }
    }else if(s.low&&f.z<2){
      shinGuard(f,s);
      if(a?.beat&&!a.read)returnBrush(a,s);
    }
    else if(s.brace)ironGuard(s);
    else if(a?.hook09&&!a.read){
      if(a.beat)returnBrush(a,s);
      else if(a.t>.15&&a.wind-a.t>.045){
        const q=softMotion?.5:smooth((a.t-.15)/.3);
        stroke(-42,-61,-6,-64,43,-58,3.6,wash);
        stroke(-40,-63,-9,-64,41,-59,1.4,ochre);
        glint(-42,-60,2.3+2*q);
      }
    }
    c.restore();
  }
  // A school interrupt is a contact on an existing live stroke. The same
  // opening is observed by after() and tick(), never charged twice.
  function cross(f,reason='截棍破势'){
    if(!eligible(f)||!host.groundH(f)||host.open(f)||!f.a?.form3||f.a.read)return false;
    const s=record(f);
    host.exposeH(f,reason);
    if(!host.open(f))return false;
    observe(f,s);
    return true;
  }
  function react(f,a,d,loss){
    if(!eligible(f)||!(loss>0))return;
    const s=record(f);
    s.recoil={at:live,dir:sign(d)||-f.dir,power:clamp(loss/23,.36,1)};
    if(host.open(f)&&live-s.breakAt<.04&&!s.missed){
      s.struck=a?.leg||a?.rush?'gut':'brow';
      cue23('cloth',.21,.84);
    }
    if(!host.open(f)&&live-(s.tapAt??-1)>.14){
      s.tapAt=live;
      cue23('wood',.12+.08*s.recoil.power,a?.leg ? .73 : 1.04);
    }
  }
  // Frames registered on the soles, independent of the throw, flight and
  // wall atlases. Reuse ironPose3 for the strike itself and its timed glint.
  const cropped={
    // trainer: set at the shin, tucked thrust, late low sweep, coiled return
    set:[343,415,715,717,493,707,.397],
    tuck:[721,409,1028,718,869,709,.402],
    low:[333,784,730,1085,481,1068,.40],
    coil:[716,723,1016,1085,872,1070,.384],
    // react: hand to brow, breath knocked out, caught on one knee
    brow:[408,441,782,868,584,846,.255],
    gut:[8,17,383,435,205,421,.273],
    knee:[785,505,1196,859,979,838,.273]
  };
  const mask={
    low:[333,784,695,784,695,894,730,894,730,1086,333,1086],
    coil:[716,723,1016,723,1016,1086,743,1086,743,900,716,900]
  };
  function tile(sheet,key,side,lean,x=0){
    const [l,t,r,b,px,py,scale]=cropped[key];
    c.save();c.scale(side,1);
    if(!softMotion){c.translate(x,0);c.rotate(lean)}
    c.scale(scale,scale);c.translate(-px,-py);
    if(mask[key]){pathA2(mask[key]);c.clip()}
    c.drawImage(sheet,l,t,r-l,b-t,l,t,r-l,b-t);
    c.restore();
  }
  function pose(f){
    if(!eligible(f)||f.exit21||f.knock>0||f.z>2||!images.ironTrainer)return false;
    const s=records.get(f),a=f.a;
    if(!s||a&&!a.form3)return false;
    const r=s.recoil,q=r?cap((live-r.at)/.24):1;
    const back=softMotion||q===1?0:r.dir*r.power*Math.sin(Math.PI*(.18+.82*q))*(1-q);
    const open=host.open(f),age=live-s.breakAt;
    if(!back&&!s.brace&&!s.low&&!a&&!open)return false;
    c.save();
    if(back)c.rotate(back*.105);
    if(open&&images.ironReact&&age<.34&&s.struck){
      // A broken high guard folds at the waist, a punched low guard at
      // the brow. Follow the blow onto the near knee before rising.
      const which=age>.165?'knee':s.struck;
      tile(images.ironReact,which,-f.dir,-.054*Math.sin(age*10.4),-2);
    }else if(open&&s.missed&&age<.185){
      tile(images.ironTrainer,'set',f.dir,.039*Math.sin(age*16),3);
    }else if(s.low&&!f.roll&&live-s.clack<.135&&(!a||a.wind-a.t>.1)){
      const lift=1-smooth((live-s.clack)/.135);
      tile(images.ironTrainer,'tuck',f.dir,-.086-.145*lift,-5*lift);
    }else if(s.low&&!f.roll&&!a){
      const planted=f.recover3-live;
      tile(images.ironTrainer,planted>.24?'set':'low',f.dir,-.026,0);
    }else if(s.low&&a?.id==='ram'&&a.wind-a.t>.18){
      tile(images.ironTrainer,a.t<.15?'low':'tuck',a.dir,-.04,-3);
      glint((a.t<.15?85:39)*a.dir,a.t<.15?-20:-59,5.3);
    }else if(a?.hook09&&a.beat&&a.wind-a.t>.14){
      const left=a.wind-a.t,t=live-s.turn;
      const twist=smooth((t-.18)/.21);
      tile(images.ironTrainer,left>.35?'low':'coil',a.dir,
        .059-.145*twist,3-6*twist);
      glint((left>.35?89:-48)*a.dir,left>.35?-17:-96,4.6+twist*1.6);
    }else{
      if(!softMotion&&!f.reacting){
        if(s.brace){
          const t=cap((live-s.brace.at)/baitTime);
          c.rotate(-f.dir*.045*Math.sin(t*Math.PI));
        }else if(a){
          const t=a.t-a.wind;
          const recoil=Math.sin(Math.PI*cap((t+.32)/.26));
          const thrust=Math.sin(Math.PI*cap((t+.06)/.15));
          c.rotate(f.dir*(thrust*.052-recoil*.049));
        }else if(open)c.rotate(f.dir*.07*Math.sin(Math.PI*cap(age/.49)));
      }
      const drawn=host.poseActor(f);
      c.restore();return !!drawn;
    }
    c.restore();return true;
  }
  return {pose,react,cross,reset,tick,think,before,after,note,ground,front};
})();
