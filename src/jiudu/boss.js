// 晒衣巷 · 守楼鹤影。One opponent, one clock. The host owns the actor,
// strike, warning, contact, damage and defeat. Only choose and link forms here.
const alleyBoss=(()=>{
  let duel=new WeakMap();
  function reset(){duel=new WeakMap()}
  const ours=f=>alley09.round===2 && f?.kind==='crane' && f.boss && !f.spar && !f.schoolDummy;
  const alive=f=>f.hp>0 && !f.gone && !f.dying && !f.flight && !f.held && !f.embed;
  function state(f){
    if(!duel.has(f))duel.set(f,{
      red:false, turn:0, link:null, openUntil:0, changeUntil:0,
      ready:live+clamp(f.cd||0,0,.68), trace:null
    });
    return duel.get(f);
  }
  function open(f){
    return ours(f)&&alive(f)?Math.max(0,(duel.get(f)?.openUntil||0)-live):0;
  }
  const styles={
    palm:{base:'skim',name:'问巷掌',wind:.54,active:.12,reach:94,lane:24,high:72,hit:10},
    skim:{base:'skim',name:'穿巷掠影',wind:.74,active:.32,hit:14},
    dive:{base:'dive',name:'折檐坠',wind:1.04,hit:17},
    rain:{base:'rain',name:'檐下三羽',wind:1.02,reach:46,lane:32,hit:12}
  };
  // Short and long palms share the illustrated lunge. The per-cast copy
  // is also what telegraph3 and stepForm3 read. Never edit strokes3.
  function begin(f,p,s,key,link){
    const cfg=styles[key],id=cfg.base;
    streetBattle.begin3(f,p,id);
    const a=f.a;
    a.move={...a.move,...cfg};
    a.wind=a.move.wind=cfg.wind-(s.red?(key==='palm'?.04:.08):0);
    a.crane09=key;
    a.link09=link;
    a.taps09=0;
    if(id==='skim'){
      const gap=abs(a.from-a.mark);
      // Do not finish inside a player backed against the end of the lane.
      const room=(a.dir>0?scene.width-35-a.mark:a.mark-35);
      // The hit pushes a standing target ~32 px in our direction. Leave
      // room beyond that recoil, or finish a full palm short at the wall.
      const pass=key==='skim'&&room>=89;
      const step=pass?gap+89:Math.min(key==='palm'?21:a.move.step,Math.max(0,gap-56));
      a.to=a.from+a.dir*step;
      if(step>275)a.move.active+=(step-275)/1000;
    }
    if(id==='dive'){
      // Near a wall, land on the open side of the mark.
      const spot=a.mark-a.dir*56;
      a.to=(spot<35||spot>scene.width-35)?a.mark+a.dir*56:spot;
    }
    if(id==='rain'){
      // Keep three distinct danger spots even if a side feather hits a wall.
      const spacing=116, left=35, right=scene.width-35;
      const start=a.mark-spacing<left?a.mark:a.mark+spacing>right?a.mark-2*spacing:a.mark-spacing;
      a.marks=[start,start+spacing,start+2*spacing];
    }
    s.link=null;
    f.recover3=0;
    a.dur=a.wind+a.move.active;
    streetBattle.state.nextTell=live+a.dur+.10;
    if(key==='dive'||key==='rain')noiseLayer(.26,1250,.048,0,'highpass');
    if(link)cue23('cloth',.23,1.36);
  }
  function choose(f,p,s){
    const dx=abs(p.x-f.x),dy=abs(p.y-f.y);
    const close=dx<=94, aligned=dy<=21;
    if(s.link){
      // A follow-up locks a fresh line. Do not bend the previous attack.
      const prev=s.link.key;
      if(prev==='palm')return s.red?'dive':aligned&&dx<294?'skim':null;
      if(prev==='rain')return aligned&&dx<298?'skim':'dive';
      if(prev==='skim')return close&&aligned?'palm':'dive';
      return close&&aligned?'palm':null;
    }
    const plan=s.red?['rain','palm','dive','skim','palm']:['palm','dive','skim','palm'];
    let key=plan[s.turn%plan.length];
    if(key==='palm'&&!close)key='skim';
    if(key==='skim'&&(!aligned||dx>309))key='dive';
    if(key==='palm'&&!aligned)key='dive';
    return key;
  }
  // An unfurled wing resists a light touch but the rising shoulder can
  // be interrupted. No hits are negated, even in the middle of a charge.
  function exposed(a){
    if(!a?.crane09||a.read)return false;
    switch(a.crane09){
      case 'rain':return a.t<a.wind-(a.unbound09?0:.16);
      case 'skim':return a.t>=.27&&a.t<a.wind-.18;
      default:return false;
    }
  }
  function trace(f,s,why){
    const a=f.a;
    s.trace={why,t:live,x:why==='dive'?a.mark:f.x,y:f.y,d:f.dir,red:s.red,
      marks:a?.marks,lane:a?.lane};
  }
  function punish(f,s,a,reason,seconds){
    if((f.a && f.a!==a) || open(f)>0)return;
    s.miss=!f.a&&a.sounded&&!a.read;
    s.broken=a.crane09;s.pressUntil=0;s.lastKick=-10;
    f.a=null; f.vx=0;
    if(f.z>2)f.vz=Math.min(f.vz,-135);
    else f.z=f.vz=0;
    f.coolPose3=a.id==='rain'?'dive':a.id;
    f.recover3=s.openUntil=live+seconds;
    s.ready=s.openUntil+.12;
    f.cd=seconds+.12;
    s.link=null;
    streetBattle.state.nextTell=live+.1;
    trace(f,s,'break');
    if(s.miss)cue23('step',.26,.68);
    else cue23('cloth',.33,.67);
    alley09.breakAt(f,reason);
  }
  // Arm one retreat only after two actual leg contacts. A paid opening
  // is never cut short and a dodge/wind read always outranks the retreat.
  function remember(s,a){
    const kick=a.normal&&a.leg&&!a.counter&&!a.rush&&!a.fromAir;
    if(!kick){s.lastKick=-10;s.pressUntil=0;return}
    if(live-(s.lastKick??-10)<1.07)s.pressUntil=live+1.23;
    s.lastKick=live;
  }
  function slip(f,p,s){
    const d=sign(p.x-f.x)||f.dir;
    const back=clamp(f.x-d*124,35,scene.width-35);
    // Fold past him if the wall cuts off a retreat. Neither landing point
    // tracks the player after takeoff. This step has no attack volume.
    const end=abs(back-f.x)>66?back:clamp(f.x+d*149,35,scene.width-35);
    const dy=f.y>(scene.min+502)*.5?-53:53;
    s.slip={x:f.x,to:end,row:f.y,lane:f.y+dy,at:live,d};
    s.pressUntil=0;s.lastKick=-10;s.slipAt=live;
    s.link=null;s.ready=f.recover3=live+.77;
    f.vz=466;f.z=.1;f.vx=0;f.cd=.77;f.dir=d;
    cue23('step',.31,.84);cue23('cloth',.37,1.22);
    if(!softMotion)dust(f.x,f.y,d,'#d7c694',5);
  }
  function foldStep(f,p,s){
    const b=s.slip,t=live-b.at,q=sat(t/.69);
    const v=q*q*(3-2*q);
    f.x=mix(b.x,b.to,v);f.y=mix(b.row,b.lane,v);
    if(f.z>0&&t<.84)return;
    f.dir=sign(p.x-f.x)||b.d;
    s.slip=null;
    cue23('step',.28,1.02);
    // Require a separate, readable tell on the new line.
    s.ready=Math.max(live+.08,s.ready);
    if(!softMotion)dust(f.x,f.y,f.dir,'#c9b793',4);
  }
  function after(f,hit,loss){
    if(!ours(f)||!alive(f)||!hit||loss<=0)return;
    const a=f.a,s=state(f);
    if(!s.slip&&open(f)<=0)remember(s,hit);
    if(!a?.crane09||a.read)return;
    const fist=hit.kind==='jab'||hit.kind==='jab2';
    if(a.crane09==='skim'&&fist&&a.lastFist09!==live){
      a.taps09++;a.lastFist09=live;
    }
    if(!exposed(a))return;
    // The first palm peels away a primary. The gold quill then signals
    // a real opening for the kick. Unpaired kicks still inflict full damage.
    if(a.id==='rain'){
      if(!a.unbound09 && (fist||hit.kind==='hammer'||hit.kind==='elbow'||hit.rush==='shoulder')){
        a.unbound09=true;a.goldAt09=a.t;
        cue23('cloth',.42,1.34);tone(735,.11,'sine',.065,1176);
      }else if(a.unbound09&&hit.leg)punish(f,state(f),a,'截羽破势',1.22);
      return;
    }
    if(hit.leg||hit.counter||hit.kind==='hammer'||hit.kind==='elbow'||
       hit.rush==='shoulder'||hit.kind==='riposte'||a.taps09>=2){
      punish(f,state(f),a,'折翼破掌',1.22);
    }
  }
  function imminent(p,f){
    if(!ours(f))return;
    const a=f.a;
    if(!alive(f)||a?.id!=='skim'||!a.crane09||a.read||a.hit||f.stun>0||f.z>0||p.z>1||p.stand)return false;
    const left=a.wind-a.t;
    // A palm at the other end of the alley is not yet a melee threat.
    return left>0 && left<=windWindow+1e-8 && streetBattle.touches3(f,p,a,true);
  }
  function finish(f,p,s,a){
    if(!a.hit||p.a?.kind==='riposte'){
      punish(f,s,a,a.id==='rain'?'躲尽三羽':a.id==='dive'?'鹤落扑空':'错身破掌',a.id==='dive'?1.26:1.08);
      return;
    }
    const key=a.crane09;
    const link=a.connected && (s.red ? a.link09<1 || (a.link09===1 && key==='dive') :
      a.link09===0 && key==='palm' && s.turn%4===1);
    s.link=link?{key,step:a.link09+1}:null;
    if(!link&&s.pressUntil>live&&live-(s.slipAt??-10)>3.6&&(s.red||f.hp>f.max/2)){
      slip(f,p,s);return;
    }
    const wait=link?.21:s.red?.51:.65;
    f.recover3=live+wait;
    s.ready=f.recover3+(link?0:.14);
    f.cd=s.ready-live;
  }
  function change(f,p,s){
    f.red3=s.red=true;
    f.dir=sign(p.x-f.x)||f.dir;
    s.turn=0;
    s.link=null;
    f.coolPose3='dive';
    f.recover3=s.changeUntil=live+.74;
    // Commit once to a diagonal retreat. It never follows the player's
    // subsequent input, never changes the damage rules, and can be chased.
    s.retreat={x:clamp(f.x-93*f.dir,35,scene.width-35)-f.x,
      y:f.y>(scene.min+502)*.5?-53:53,q:0};
    s.ready=f.recover3;
    f.cd=.74;
    trace(f,s,'change');
    cue23('cloth',.45,.78);
    noiseLayer(.28,685,.108);
    tone(153,.29,'triangle',.11,54);
  }
  function think(f,p,dt){
    if(!ours(f)||!alive(f)||dojo||schoolPracticing()||(f.a&&!f.a.crane09))return false;
    const s=state(f),a=f.a;
    if(a?.id==='dive'){f.glow-=dt;f.cd-=dt}
    else physics(f,dt);
    f.x=clamp(f.x,35,scene.width-35);
    f.y=clamp(f.y,scene.min,502);
    if(a){
      // Stop on the recognition frame. The original L+Space step and J
      // follow can now cross the same shoulder instead of chasing a dash.
      if(a.read){punish(f,s,a,'借风破掌',1.09);return true}
      const was=a.sounded;
      if(!a.foldSound09&&a.wind-a.t<=(a.id==='dive'?.30:.16)){
        a.foldSound09=true;
        cue23('cloth',a.id==='dive'?.33:.20,a.id==='rain'?1.41:.92);
        if(a.id==='dive')noiseLayer(.14,860,.061,0,'highpass');
      }
      streetBattle.stepForm3(f,p,dt);
      if(!was&&a.sounded){
        trace(f,s,a.id);
        if(a.id==='dive')noiseLayer(.15,490,.105);
        if(a.id==='rain')cue23('cloth',.28,1.52);
      }
      if(!f.a&&alive(f)&&p.hp>0)finish(f,p,s,a);
      return true;
    }
    if(s.slip){foldStep(f,p,s);return true}
    if(f.knock>0||f.z>0||open(f)>0)return true;
    if(s.retreat){
      const r=s.retreat,q=rise((live+.64-s.changeUntil)/.42);
      f.x=clamp(f.x+r.x*(q-r.q),35,scene.width-35);
      f.y=clamp(f.y+r.y*(q-r.q),scene.min,502);
      r.q=q;
      if(s.changeUntil>live)return true;
      s.retreat=null;
    }
    // A lifetime threshold, never a heal or a forced cancellation.
    if(!s.red&&f.hp<=f.max/2){change(f,p,s);return true}
    if(f.recover3>live||f.stun>0)return true;
    const dist=abs(p.x-f.x);
    f.dir=sign(p.x-f.x)||f.dir;
    if(live<s.ready || streetBattle.busy3() || dist>410){
      if(dist>410)s.link=null;
      streetBattle.moveCloser3(f,p,dt,s.red?110:94,74);
      return true;
    }
    const key=choose(f,p,s);
    if(!key){
      s.link=null;s.ready=live+.32;
      return true;
    }
    if(!s.link)s.turn++;
    begin(f,p,s,key,s.link?.step||0);
    return true;
  }
  function note(f){
    if(!ours(f)||!alive(f))return '';
    const s=duel.get(f),a=f.a;
    if(!s)return '';
    if(open(f)>0)return s.miss?'落空 · 可追击':'折翼 · 可追击';
    if(s.slip)return '敛翼换步';
    if(s.changeUntil>live)return '朱翎展势';
    if(a?.crane09){
      if(a.id==='rain'&&exposed(a))return a.unbound09?'金羽·接K':'三羽·先J';
      if(exposed(a))return '穿巷·可截';
      return (a.link09?'连·':'')+a.move.name;
    }
    if(s.link)return '回身续招';
    return s.red?'朱翎 · 不可擒':'守楼 · 不可擒';
  }

  // Illustration is keyed to the same live clock as the collision forms.
  // The host draws the ground warnings, sprite and contact effects itself.
  const sat=x=>clamp(x,0,1), rise=x=>1-(1-sat(x))**2;
  const ink='#182239',silk='#fff3d4',gilt='#ffd996';
  const accent=red=>red?'#ce4938':'#38848f';
  function at(f){
    const scale=depth(f.y);
    c.translate(proj(f.x,f.y),sightY(f.y));
    c.scale(f.dir*scale,scale);
    c.translate(0,-f.z);
  }
  // Narrow, split tips and a single dry shaft keep each feather readable
  // against the paper, dark shop signs and light laundry.
  function quill(x,y,angle,len,w,red,bright=false){
    c.save();c.translate(x,y);c.rotate(angle);
    c.scale(len/82,w/10);
    c.fillStyle=ink;
    c.beginPath();c.moveTo(-2,3);
    c.bezierCurveTo(25,-22,54,-7,84,-14);
    c.quadraticCurveTo(70,-3,58,-2);
    c.lineTo(63,-6);c.lineTo(47,3);
    c.quadraticCurveTo(20,11,-2,3);c.fill();
    c.fillStyle=bright?'#ffcd57':silk;
    c.beginPath();c.moveTo(2,2);
    c.bezierCurveTo(22,-17,54,-5,76,-12);
    c.lineTo(55,-5);c.lineTo(59,-8);c.lineTo(45,0);
    c.quadraticCurveTo(30,5,2,2);c.fill();
    c.fillStyle=bright?'#fffbd9':accent(red);
    c.beginPath();c.moveTo(24,5);
    c.quadraticCurveTo(53,-7,82,-13);
    c.lineTo(51,-2);c.lineTo(57,-6);c.lineTo(43,1);c.fill();
    c.beginPath();c.moveTo(-7,6);c.quadraticCurveTo(16,-4,64,-9);
    c.lineWidth=1.1;c.strokeStyle=gilt;c.stroke();
    if(bright&&len>=45){
      // A broken shaft and two notches keep the gold cue feather-shaped
      // against the paler body of a full wing, also during hit stop.
      c.beginPath();c.moveTo(2,2);c.quadraticCurveTo(25,-5,64,-9);
      c.moveTo(23,-2);c.lineTo(17,-9);c.lineTo(26,-3);
      c.moveTo(41,-6);c.lineTo(34,-11);
      c.moveTo(30,-3);c.lineTo(24,5);
      c.strokeStyle='#803514dc';c.lineWidth=1.2;c.stroke();
    }
    if(len>68){
      c.beginPath();c.moveTo(15,0);c.lineTo(21,-6);
      c.moveTo(20,-1);c.lineTo(25,-7);
      c.moveTo(29,-3);c.lineTo(39,-7);
      c.moveTo(33,-4);c.lineTo(41,-6);
      c.lineWidth=.68;c.strokeStyle='#794c399a';c.stroke();
    }
    c.restore();
  }
  const lengths=[117,126,108,91,85,66];
  function wing(side,q,red,tuck,flutter=0){
    // The wrist leads the outer primaries. Tuck them in individually
    // instead of rotating a rigid fan through the wearer's shoulders.
    const hand=sat(q+flutter*.11-tuck*.33);
    c.save();c.scale(side,1);c.translate(14,-82);
    c.rotate(.39-.55*hand+tuck*.87-.095*flutter);
    const span=.55+.45*hand;
    c.scale(span,span);
    for(let i=5;i>=0;i--){
      const reach=lengths[i],delay=(5-i)/5;
      const close=sat((tuck-delay*.18)*1.23);
      const lift=flutter*(.036+.08*delay);
      const roll=-.48+i*(.113+.091*hand)-.17*hand+lift+close*(delay*.33-.15);
      quill(8+i*1.6,-i*.7,roll,reach*(1-.18*close),16-i*.6,red&&i%3!==1);
    }
    for(let i=3;i>=0;i--)quill(3,-i,-.44+i*.24,74-i*5,12,red&&i===1);
    ribbon(12,-5,84,-.46,1.05,6,.78,ink,-1);
    ribbon(12,-5,83,-.47,.97,1.6,.78,gilt,-1);
    c.restore();
  }
  function echo(f,s){
    const a=f.a, red=s.red;
    if(s.changeUntil>live){
      const q=sat(1-(s.changeUntil-live)/.74);
      c.globalAlpha*=Math.sin(q*Math.PI)*.82;
      for(const d of [-1,1])wing(d,softMotion?.75:rise(q*1.4),true,.13);
      return;
    }
    if(s.slip){
      const t=sat((live-s.slip.at)/.74),q=Math.sin(t*Math.PI);
      c.globalAlpha*=.75*q;
      for(const d of [-1,1])wing(d,softMotion?.64:q,red,softMotion?.2:1-q,softMotion?0:Math.sin(7*t));
      return;
    }
    if(!a?.crane09)return;
    const q=sat(a.t/a.wind),left=a.wind-a.t;
    const riseIn=rise(a.t/.19),fold=rise(1-left/.24);
    if(a.id==='rain'||a.id==='dive'){
      c.globalAlpha*=riseIn*(1-fold)*.74;
      const arc=softMotion?.74:rise(q*1.84);
      const flutter=softMotion?0:Math.sin(q*Math.PI*2.35-.5);
      const tuck=softMotion?.18:fold;
      c.translate(0,softMotion?0:-5*Math.sin(Math.PI*q));
      c.save();
      if(a.id==='dive')c.globalAlpha*=sat((.75-q)/.21);
      wing(1,arc,red,tuck,flutter);
      c.restore();
      wing(-1,arc,red,tuck,flutter*.84);
    }else{
      const dash=a.crane09==='skim';
      c.globalAlpha*=riseIn*(.36+.44*q);
      if(left>0){
        c.translate(-11,-54);
        const angle=softMotion?0:.19-.46*q;
        for(let i=0;i<3;i++)quill(-13,-12+i*4,Math.PI+angle+.17*i,
          (dash?102:73)*(1-.14*i),9,red&&i!==1,exposed(a)&&i===0);
      }else if(dash){
        const dist=Math.min(151,abs(f.x-a.from)+38);
        c.translate(-22,-59);c.scale(dist/130,1);
        for(let i=0;i<3;i++){
          c.beginPath();c.moveTo(8,-30+i*18);
          c.bezierCurveTo(-55,-26+i*13,-54,-4+i*23,-141,-16+i*19);
          c.quadraticCurveTo(-57,-38+i*18,8,-30+i*18);
          c.fillStyle=[ink,accent(red),silk][i];c.fill();
        }
      }
    }
  }
  function ground(f){
    if(!ours(f)||!alive(f))return;
    const s=duel.get(f);
    if(!s)return;
    c.save();at(f);echo(f,s);c.restore();
    // Fallen pinions belong to the world, not to the hit-reacting body.
    const e=s.trace;
    if(!e||e.why!=='break')return;
    const u=sat((live-e.t)/Math.max(.1,s.openUntil-e.t));
    if(u>=1)return;
    const q=softMotion?1:rise(u*2.35);
    c.save();c.translate(proj(e.x,e.y),sightY(e.y));c.scale(e.d,1);
    c.globalAlpha*=sat((1-u)*3);
    for(let i=0;i<(softMotion?2:5);i++){
      const d=s.miss?(i%2?.54:1):i%2?1:-1,r=26+i*12;
      const y=mix(-64+i*6,2+i*2,q)-Math.sin(q*Math.PI)*(33+i*7);
      quill(d*(r*q+9),y,(d>0?0:Math.PI)+d*(1.9*(1-q)-.14+i*.095),22+i*3,4+i*.31,e.red,
        i===0&&s.broken==='rain'&&!s.miss);
    }
    c.restore();
  }
  function front(f){
    if(!ours(f)||!alive(f))return;
    const s=duel.get(f);
    if(!s)return;
    const a=f.a,e=s.trace;
    if(a?.id==='rain'&&a.unbound09&&exposed(a)){
      c.save();at(f);
      const q=softMotion?1:rise((a.t-a.goldAt09)/.16);
      const drift=softMotion?0:Math.sin(a.t*14)*.08;
      // The root starts at the raised sleeve, already readable in hit stop.
      c.translate(40+18*q,-108-19*q);
      c.rotate(drift);
      quill(0,0,-.49-.35*q,49+14*q,12,true,true);
      ribbon(3,-4,17,1.1,2.53,3.8,.93,ink);
      ribbon(3,-4,17,1.1,2.53,2,.94,gilt);
      if(!softMotion)for(let i=0;i<4;i++){
        const w=((a.t-a.goldAt09)*2.8+i*.25)%1;
        ellipse(9+15*i*w,-19*w-16*i*w,1.9*(1-w),2.6*(1-w),i%2?silk:gilt);
      }
      c.restore();
    }
    if(a?.id==='skim'&&a.crane09){
      const left=a.wind-a.t;
      // A lifted pinion along the back marks the interruptible crouch.
      // Let it fold away before the tighter wrist flash for a wind read.
      if(exposed(a)){
        const q=softMotion?.82:Math.sin(Math.PI*sat((a.t-.27)/(a.wind-.45)));
        c.save();at(f);
        quill(-17,-62,Math.PI+.56+.22*q,66+13*q,10,s.red,true);
        c.restore();
      }
      if(left>-.14 && (left<=0||imminent(player,f))){
        const q=rise((windWindow-left)/windWindow);
        c.save();at(f);
        // Gold gathers at the wrist for exactly the ordinary wind window.
        c.globalAlpha*=sat((left+.14)/.14);
        const u=left>0?0:rise(-left/.12),x=39+q*7+u*47,y=-47-22*u;
        const rad=9+q*10+u*13;
        c.translate(x,y);c.rotate(-.27);
        ribbon(0,0,rad,.95,3.01,8,.9,ink);
        ribbon(0,0,rad,1.09,2.87,4,.9,gilt);
        ribbon(0,0,rad+4,.56,1.66,1.7,.94,silk);
        if(left>0)quill(-4,7,-.85,18+q*7,4.2,false,true);
        c.restore();
      }
    }
    if(s.recoil&&!softMotion&&live-s.recoil.at<.21){
      const t=rise((live-s.recoil.at)/.21);
      c.save();at(f);c.scale(f.dir*s.recoil.dir,1);c.globalAlpha*=1-t*t;
      for(let i=0;i<3;i++)quill(18+(23+11*i)*t,-69-(44-i*9)*t+18*t*t,
        -.6+i*.24+.5*t,14+i*4,3.8,s.red);
      c.restore();
    }
    if(!e||e.why==='break')return;
    const q=sat((live-e.t)/(e.why==='change'?.73:.41));
    if(q>=1)return;
    c.save();c.translate(proj(e.x,e.y),sightY(e.y));c.scale(e.d,1);
    const u=softMotion?.64:rise(q),wide=e.why==='change';
    c.globalAlpha*=(1-q)*.95;
    if(e.why==='rain'){
      // Pin the burst to each actual mark. Do not mark the gaps as hits.
      for(const x of e.marks){
        const dx=e.d*(proj(x,e.lane)-proj(e.x,e.y)),dy=sightY(e.lane)-sightY(e.y);
        for(const d of [-1,1])quill(dx+d*4,dy,d>0?-.63:3.72,22+26*u,5,e.red);
      }
    }else if(e.why==='dive'||wide){
      const w=(wide?156:94)*(.43+.61*u);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        ribbon(0,0,w,.29,1.74,10,.26,ink);
        ribbon(0,0,w,.18,1.51,5,.26,accent(e.red));
        ribbon(0,0,w+3,.14,1.61,2,.26,gilt);
        if(!softMotion){
          for(let i=0;i<(wide?6:3);i++){
            const t=i*.36+u*1.3,dy=(wide?114:42)*Math.sin(t);
            streetBattle.plume(w*(.48+i*.13),-dy-5,.38+i*.035,-t,.92);
          }
        }
        c.restore();
      }
    }
    c.restore();
  }
  function cross(f,reason='折翼破势'){
    if(!ours(f)||!alive(f)||!f.a?.crane09||f.a.read||open(f)>0)return false;
    punish(f,state(f),f.a,reason,1.22);
    return open(f)>0;
  }
  function react(f,a,d,loss){
    if(!ours(f)||!alive(f)||!(loss>0))return;
    const s=state(f);
    s.recoil={at:live,dir:sign(d)||-f.dir,power:clamp(loss/26,.35,1)};
    if(!open(f)&&live-(s.tapAt??-1)>.13){
      s.tapAt=live;
      cue23('cloth',.14+.09*s.recoil.power,a?.leg ? .82 : 1.22);
    }
  }
  // Sole, toe, cuff and outstretched hand have different registrations.
  // Clip two crowded cells to keep neighbouring sleeves out of the frame.
  const plates=[
    [12,104,371,384,206,363,.346],[422,37,826,380,638,360,.35],
    [843,62,1361,330,1080,304,.34],[1309,66,1753,384,1510,364,.35],
    [5,418,387,861,198,849,.35],[433,404,831,841,645,823,.353],
    [862,420,1302,798,1081,780,.35],[1317,570,1764,866,1543,846,.356]
  ];
  const trim=[
    [843,62,1361,62,1361,198,1318,252,1318,333,843,333],
    [1373,66,1753,66,1753,384,1309,384,1309,267,1346,249,1361,199]
  ];
  function plate(i,x=0,y=0,tilt=0){
    const [l,t,r,b,px,py,size]=plates[i];
    c.save();
    if(!softMotion){c.translate(x,y);c.rotate(tilt)}
    else if(i===2)c.translate(0,-16);
    c.scale(size,size);c.translate(-px,-py);
    if(i===2||i===3){pathA2(trim[i-2]);c.clip()}
    c.drawImage(images.craneBoss,l,t,r-l,b-t,l,t,r-l,b-t);
    c.restore();
  }
  function flourish(a){
    const t=a.t,left=a.wind-t,q=sat(t/a.wind);
    if(a.id==='dive'){
      if(t<.095)return plate(0,0,2,.07);
      if(t<.28)return plate(4,-2,1,-.04);
      if(left>.32)return plate(5,0,-2,-.09*Math.sin(q*Math.PI));
      if(left>.024)return plate(6,0,-2,.15*rise(1-left/.32));
      return plate(7,4,0,.045);
    }
    if(a.id==='rain'){
      if(t<.13)return plate(4,-2,1,-.08);
      if(left>.19)return plate(5,0,-2*Math.sin(q*Math.PI),a.unbound09?-.058:.024);
      if(left>.07)return plate(4,1,1,.045);
      return plate(3,3,0,.028);
    }
    if(a.crane09==='palm'){
      if(left>.31)return plate(0,0,1,-.04);
      if(left>.064)return plate(4,0,0,-.076);
      return plate(3,3,0,.056*Math.sin(sat((.064-left)/.18)*Math.PI));
    }
    if(left>.21)return plate(0,-3,0,-.065*rise(t/.32));
    if(left>.016)return plate(1,1,0,.065);
    const dash=sat(-left/a.move.active);
    if(dash>.91)return plate(3,4,0,.027);
    if(!softMotion&&dash>.02){
      c.save();c.globalAlpha*=.18;
      plate(2,-Math.min(26,abs(a.from-a.previous)), -17);c.restore();
    }
    plate(2,0,-15-Math.sin(dash*Math.PI)*6,.05*dash);
  }
  function pose(f){
    if(!ours(f)||!alive(f)||f.exit21||f.knock>0||!images.craneBoss)return false;
    const s=duel.get(f),a=f.a;
    if(!s||a&&!a.crane09||streetBattle.state.intro)return false;
    const r=s.recoil,q=r?sat((live-r.at)/.27):1;
    if(!a&&!s.slip&&f.recover3<=live&&q===1)return false;
    c.save();c.scale(f.dir,1);c.translate(0,-f.z);
    if(q<1&&!softMotion){
      const rock=r.dir*f.dir*r.power*(1-q)*Math.cos(5*q);
      c.translate(2*rock,0);c.rotate(rock*.126);
    }
    if(a)flourish(a);
    else if(open(f)){
      // A missed stroke carries the palm forwards. A real interruption
      // knocks the shoulders back before the supporting hand hits the floor.
      const t=live-s.trace.t;
      if(t<.16){
        if(s.miss)plate(s.broken==='dive'?7:3,4,1,.10);
        else plate(4,-4,-1,-.17*(1-t/.24));
      }else if(open(f)>.27)plate(7,1,0,.03*Math.sin(t*7));
      else plate(0,-1,0,-.03);
    }else if(s.slip){
      const t=live-s.slip.at;
      if(t<.12)plate(4,0,0,-.11);
      else if(t<.49)plate(5,0,-1,-.10);
      else plate(t<.65?4:0,1,0,.038);
    }else if(s.changeUntil>live){
      const q=1-(s.changeUntil-live)/.74;
      plate(q<.18?7:q<.49?4:5,0,0,-.051);
    }else if(q<.61)plate(4,-3,0,-.064);
    else plate(f.recover3-live>.27&&f.coolPose3==='dive'?7:0);
    c.restore();
    return true;
  }
  return {pose,react,cross,reset,think,after,open,imminent,note,ground,front};
})();
