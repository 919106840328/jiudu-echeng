// 九渡小游 · 三位师傅。演练自有脚步、碰撞和时间，街战只接收学成结果。
const cityMasters = (() => {
  const lessons = [
    {id:'gate', place:'晒衣巷', name:'铁杆教头', move:'八极开门炮', key:'J', ink:'#923b24',
      say:'见我抬棍再进门。肘先敲，肩再撞。', done:'好！下回进印铺，记得只用手敲门。'},
    {id:'swallow', place:'户部巷', name:'曲小灯', move:'燕子翻身剪', key:'K', ink:'#a3312c',
      say:'我折了两只燕。先蹬背后的，翻身再剪前头的！', done:'两只都飞了！这回走马灯里，得给你剪个影儿。'},
    {id:'returning', place:'古琴台', name:'老许', move:'回雁灯', key:'L', ink:'#2e6763',
      say:'灯去敲铃，回时走另一道水。你得先到那儿。', done:'听见没？去时一声，回到手里，又是一声。'}
  ];
  const clampM = (x,a,b) => Math.min(b, Math.max(a,x));
  const unit = x => clampM(x,0,1);
  const ease = (x,a,b) => {const t=unit((x-a)/(b-a));return t*t*(3-2*t)};
  const mixM = (a,b,t) => a+(b-a)*t;
  const pi = Math.PI, sin = Math.sin, absM = Math.abs;
  const api = () => typeof journey93 === 'undefined' ? null : journey93;
  const still = () => typeof softMotion !== 'undefined' && softMotion;
  const soundM = (id,level=.22,pitch=1) => {if(typeof cue23==='function')cue23(id,level,pitch)};
  const held = new Set();
  let s;
  function open(i) {
    if (!Number.isInteger(i) || !lessons[i]) i=0;
    const def=lessons[i], j=api(), known=!!j?.known(def.id);
    s={i,def,known,score:0,clock:0};
    resetRound(i===0 && (j?.wins()??0)<2 ? 'locked' : 'demo');
  }
  function resetRound(phase) {
    held.clear();
    const mirror = s.known && s.score===1;
    Object.assign(s,{phase, mirror,t:0,wait:0,action:null,bursts:[],marks:0,miss:'',walk:0,moving:false,
      x:s.i===2?244:222, y:s.i===2?(mirror?400:306):380,ready:false,near:false,stepped:false});
    s.sendY=s.y;
    s.catchY=mirror?306:400;
    locationAt();
  }
  function locationAt() {
    const beat = s.t % (s.known ? 2.95 : 3.65);
    s.beat=beat;
    if (s.i===0) {
      // Once the elbow commits, keep the visible opening for both beats.
      if (s.action) return;
      s.tx = 646-70*ease(beat,.29,.97)+70*ease(beat,2.52,2.92);
      s.open = beat>=.91 && beat<(s.known?2.16:2.72);
      s.near = s.tx-s.x <= (s.known?120:138);
      s.ready = s.near && s.open;
      s.zone = s.tx-103;
    } else if (s.i===1) {
      if (s.action) return;
      s.zone = 459+(s.known?44:19)*sin(s.t*(s.known?2.1:1.55));
      s.spread = 93+7*sin(s.t*2.7);
      s.radius = Math.min(s.spread-31,(s.known?133:147)-s.spread);
      s.ready = absM(s.zone-s.x) <= s.radius;
    } else {
      s.zone=s.action ? s.catchY : s.sendY;
      s.ready=absM(s.y-s.zone)<=(s.known?21:28);
    }
  }
  function strike() {
    if (s.action || s.wait) return;
    s.action={t:0,x:s.x,y:s.y,first:false,second:false};
    if(s.i===2)locationAt();
    s.moving=false;
    soundM(s.i===2?'throw':'swing',.22,s.i===1?1.32:.93);
  }
  function burstM(x,y,kind) {
    s.bursts.push({x,y,kind,at:s.clock});
    soundM(kind, s.phase==='demo' ? .19 : .39,kind==='elbow' ? .91 : 1.08);
  }
  function finish(ok,reason) {
    s.wait=s.phase==='demo'?1.32:.96;
    s.moving=false;
    if (s.phase==='demo') return;
    held.clear();
    if (!ok) {
      s.phase='miss';s.miss=reason;
      soundM('step',.19,.7);return;
    }
    if (s.known) {
      s.score++;
      s.phase=s.score===2?'won':'turn';
    } else {
      const j=api();
      if (!j || (!j.known(s.def.id) && !j.learn(s.def.id,'师傅传授',0))) {
        s.phase='miss';s.miss='授艺未记下，回街上再来一趟。';return;
      }
      s.phase='won';
    }
    if(s.i!==2)soundM('catch',.4,1.28);
  }
  function lamp(q) {
    const back=unit((q-.92)/1.20);
    const x=q<.92?mixM(283,701,unit((q-.1)/.82)):mixM(701,275,back);
    const y=q<.92?s.action.y-75:mixM(s.action.y,s.catchY,ease(back,0,.68))-75;
    return {x,y,back};
  }
  function resolve(dt) {
    const a=s.action;
    if (!a) return;
    a.t+=dt;
    if (s.i===2) {
      const q=a.t*(s.known?1.24:1), p=lamp(q);
      if (q>=.764 && !a.first) {
        a.first=true;
        if (absM(a.y-s.sendY) <= (s.known?21:28)) {
          s.marks=1;burstM(621,s.sendY-75,'wood');
        }
      }
      if (q>=.92 && !a.second) {a.second=true;soundM('cloth',.23,1.44)}
      if (q>=2.12) {
        const caught=absM(p.y-(s.y-75))<=(s.known?21:28);
        if (caught && s.marks) {s.marks=2;burstM(278,p.y,'catch')}
        finish(s.marks===2,!s.marks?'先对准铜铃再把灯送出去。':'灯过了手。折返时站进水纹里。');
      }
      return;
    }
    if (s.i===0) {
      if (!a.first && a.t>=.10) {
        a.first=true;
        if (s.near && s.open) {
          s.marks=1;burstM(s.tx-40,292,'elbow');
        } else s.miss=!s.near?'拳头够不着。往前再踏一步。':'横棍还在，等我把棍抬高。';
      }
      if (!a.second && a.t>=.33) {
        a.second=true;
        if (s.marks) {s.marks=2;burstM(s.tx-28,303,'slam')}
      }
    } else {
      for (const side of [-1,1]) {
        const tag=side<0?'first':'second';
        if (a[tag] || a.t < (side<0 ? .12 : .37)) continue;
        a[tag]=true;
        const bird=s.zone+side*s.spread, gap=(bird-a.x)*side;
        if (gap>=31 && gap<=(s.known?133:147)) {
          a[side<0?'rear':'front']=true;s.marks++;burstM(bird,side<0?300:278,'kick');
        }
      }
    }
    if (a.t>=.64) finish(s.marks===2,s.miss||(s.marks?'只剪到一只。脚踩进两燕正中。':'两只都没碰到，再靠近金色脚印。'));
  }
  function advance(dt) {
    s.clock+=dt;
    s.bursts=s.bursts.filter(b=>s.clock-b.at<.51);
    if (s.phase==='locked') return;
    if (s.wait>0) {
      s.wait=Math.max(0,s.wait-dt);
      if (!s.wait && s.phase==='demo')resetRound('demo');
      if (!s.wait && s.phase==='turn')resetRound('play');
      return;
    }
    if (s.phase!=='play' && s.phase!=='demo') return;
    s.t+=dt;
    const demo=s.phase==='demo';
    const dx=(+held.has('KeyD')-held.has('KeyA'))*(s.mirror?-1:1);
    const dy=+held.has('KeyS')-held.has('KeyW');
    const before=s.i===2?s.y:s.x;
    locationAt();
    if (s.i===2) {
      const dir=demo?(s.action?.t>.98?(s.mirror?-1:1):0):dy;
      s.y=clampM(s.y+dir*dt*188,306,400);
      if (demo && s.t>=.71) strike();
    } else if (!s.action) {
      const dir=demo?(s.t>.37?clampM((s.zone-s.x)/4,-1,1):0):dx;
      const speed=s.i===1 && absM(s.x-s.zone)<42 && !demo?123:238;
      s.x=clampM(s.x+dir*dt*speed,132,s.i===0?s.tx-76:660);
      if (demo && s.t>=1.64) strike();
    }
    const distance=absM(before-(s.i===2?s.y:s.x));
    s.moving=distance>.001;
    s.walk+=distance/18;
    locationAt();
    if (!s.stepped && s.ready && (s.i!==2 || s.action)) {
      s.stepped=true;
      soundM('step',demo ? .12 : .2,s.i===0 ? .8 : 1.16);
    }
    resolve(dt);
  }
  function control(k,on=true) {
    if (!s) return;
    if (!on) {held.delete(k);return}
    if (k==='Escape' || k==='KeyM' || ((k==='KeyE'||k==='Enter') && (s.phase==='locked'||s.phase==='won'))) {
      held.clear();s=null;return 'exit';
    }
    if (s.phase==='locked')return;
    if (k==='Space') {open(s.i);return}
    if (k==='KeyR') {
      if (s.phase==='won') {s.known=!!api()?.known(s.def.id);s.score=0}
      resetRound('play');return;
    }
    if (s.phase==='play' && ['KeyA','KeyD','KeyS','KeyW'].includes(k)) {held.add(k);return}
    const confirm=k==='KeyE'||k==='Enter';
    if ((s.phase==='demo'||s.phase==='miss'||s.phase==='turn') && confirm) {
      resetRound('play');soundM('cloth',.25,1.22);return;
    }
    if (s.phase==='play' && (confirm || k==='Key'+s.def.key))strike();
  }
  function status() {
    if (!s) return null;
    const {i,phase,score,mirror,x,y,zone,ready,marks,t}=s;
    return {i,phase,known:!!api()?.known(s.def.id),spar:s.known,score,mirror,x,y,zone,ready,marks,t,action:s.action?.t??null};
  }

  // Paper, wax and street light. All coordinates are on the 960 × 540 sheet.
  const cream='#ffebba', black='#162528', red='#a13020', gold='#ffc862';
  const face='"STXingkai","KaiTi","STKaiti",serif';
  function textM(x,y,value,size,col=cream,align='left',brush=false,max=870) {
    c.font='bold '+size+'px '+(brush?face:'"KaiTi","STKaiti","Microsoft YaHei",serif');
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(value,x,y,max);
  }
  function poly(a,col,w=0) {
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    else {c.closePath();c.fillStyle=col;c.fill()}
  }
  function oval(x,y,rx,ry,col,w=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,pi*2);
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function wash(x,y,w,h,col) {
    poly([x-3,y+1,x+w*.4,y-2,x+w,y+2,x+w-5,y+h*.47,x+w+3,y+h-4,x+w*.48,y+h+1,x,y+h-2,x+4,y+h*.5],col);
    for(let j=1;j<=9;j++){
      const v=y+h*j/10,n=5+3*sin(j*12.7);
      poly([x-n,v,x+11,v-1,x+2,v+2],col);
      poly([x+w-12,v-1,x+w+n,v,x+w-3,v+1],col);
    }
  }
  function glow(x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    oval(x,y,r,r,g);
  }
  const coach=[
    [20,1,307,359,166,350],[372,1,659,359,515,347],[740,38,1051,358,895,346],
    [1121,14,1448,359,1295,346],[13,362,338,718,177,708],[343,415,715,717,493,707],
    [721,409,1028,718,869,709],[1039,403,1448,716,1198,707]
  ];
  function sprite(sheet,n,x,y,h,d=1) {
    if(typeof images==='undefined'||!images[sheet])return;
    const rect=sheet==='ironTrainer'?coach[n]:rects[sheet][n];
    const [l,t,r,b,anchor=(l+r)/2,foot=b-5]=rect;
    const sc=h/(sheet==='ironTrainer'?348:sheet==='boxing'?296:sheet==='motion'?290:foot-t);
    c.save();c.translate(x,y);c.scale(d*sc,sc);
    c.drawImage(images[sheet],l,t,r-l,b-t,l-anchor,t-foot,r-l,b-t);
    c.restore();
  }
  function drawNPC(i,t=0) {
    c.save();
    const u=still()?0:sin(t*2.7+.61*i);
    c.rotate(.013*u);
    if(i===0) sprite('ironTrainer',!still()&&t%4>3.32?2:0,0,0,115,-1);
    else if(i===1) {
      sprite('cast',1,0,0,111);
      glow(-17,-78,22+u*3,'#ffb3298a');
    } else {
      sprite('neighbors',3,0,0,111);
      for(let j=0;j<2;j++) {
        const q=still() ? .4 : (t*.6+j*.42)%1;
        poly([-22-6*q,-54+9*q,-33-6*q,-55+8*q,-40-9*q,-51+6*q],'#f4cb7999',1.4);
      }
    }
    c.restore();
  }
  function teacher() {
    c.save();
    if(s.i===0) {
      const t=s.action?.t||0,stagger=s.marks?ease(t,.1,.24)*13+ease(t,.33,.57)*54:0;
      const x=s.tx+stagger;
      oval(x,382,76,11,'#21181966');
      const frame=s.phase==='locked'?0:s.marks===2?3:s.marks?6:s.open?4:s.beat<.28?0:s.beat<.9?1:2;
      sprite('ironTrainer',frame,x,381,172,-1);
    } else {
      const x=s.i===1?768:798;
      oval(x,361,49,9,'#301d1a6a');
      c.translate(x,360);c.scale(1.37,1.37);
      const b=s.bursts.at(-1),q=b?(s.clock-b.at)/.51:1;
      const beat=still()?0:sin(pi*q);
      c.rotate(-.048*beat);
      drawNPC(s.i,s.clock);
      if(s.i===1) {
        glow(-17,-78,18+beat*27,'#ffd6789e');
        if(!still())for(let j=0;j<4;j++) {
          const u=(s.clock*.51+j/4)%1;
          const dx=-18-11*sin(5*u+j),dy=-79-u*30;
          oval(dx,dy,1.7*(1-u),2.6*(1-u),'#ffd887');
        }
      } else if(beat>0) {
        c.globalAlpha*=beat;
        for(let j=0;j<3;j++){
          const dx=-30-52*q-6*j;
          poly([dx+10,-64,dx,-59,dx-3,-48,dx+2,-40,dx-1,-50,dx+2,-58],'#ffc967');
        }
      }
    }
    c.restore();
  }
  function student() {
    const t=s.action?.t??-1,gate=s.i===0;
    let x=s.x,y=s.y;
    if(gate && t>=0) x+=ease(t,0,.11)*13+ease(t,.21,.33)*(s.marks?29:9);
    oval(x,y+2,57,9,'#24161266');
    if(t<0 || (s.i===2 && t>.46 && t*(s.known?1.24:1)<1.88)){
      if(s.moving){
        const n=[1,2,1,0][Math.floor(s.walk)%4];
        sprite('hero',n,x,y-(n===2?2:0),141);
      }
      else sprite('boxing',0,x,y,145);
    } else if(gate) {
      sprite('boxing',t<.08?4:t<.23?5:t<.31?6:t<.53?7:4,x,y,145);
    } else if(s.i===1) {
      const leap=ease(t,.23,.37)*(1-ease(t,.45,.61));
      sprite('boxing',t<.08?8:t<.23?9:t<.31?10:t<.55?11:8,x+leap*23,y-11*sin(unit(t/.6)*pi)-16*leap,145,t<.24?-1:1);
    } else sprite('motion',t<.1?13:t<.46?14:12,x,y,145);
  }
  function footprint(x,y,rx,ready) {
    oval(x,y,rx+6,13,'#231d18a0');
    oval(x,y,rx,10,ready?'#ffcd57ac':'#fbe6b340');
    oval(x,y,rx,10,ready?'#fff5b4':'#eec582',2);
    for(const d of [-1,1]) {
      const a=x+d*(rx+7);
      const print=ready?'#49271899':'#ffeebd9c';
      oval(x+10*d,y-1+d*2,5.3,2.4,print);
      oval(x+10*d-7,y+d*2,1.5,2.1,print);poly([a,y,a+d*10,y-5,a+d*10,y+5],ready?'#fff6b8':gold);
    }
  }
  function bird(x,y,d,flight=0) {
    c.save();c.translate(x,y);c.scale(d,1);
    const flap=still()?0:sin(s.clock*6+d+flight*9);
    if(flight){
      c.globalAlpha*=1-ease(flight,.41,1);
      const rise=flight*(d===1?145:105);
      c.translate(185*flight,-rise-17*sin(pi*flight));
      c.rotate(-.44-.31*sin(pi*flight));
      poly([-73*flight-24,1,-17,-3,-5,2,-23,2],'#ffeec19e');
      poly([-59*flight-24,12,-21,6,-14,8],'#b3dfcfb0');
    } else poly([0,-y,0,-12],'#f3d9a8b8',1.4);
    glow(0,-6,32,s.ready?'#ffce658d':'#fff4c34c');
    const ink=d===1?'#942b24':'#144546';
    poly([-31,9,-14,0,-27,-10,0,-5,9,-13,15,-9,24,-6,14,-4,1,8],ink);
    poly([-3,2,-24,-27-flap*5,5,-11,11,-4],ink);
    poly([-2,2,-16,20+flap*4,5,11,12,-4],ink);
    poly([-17,-21-flap*5,2,-10,5,-5],cream);
    poly([-14,1,11,-4,0,6],cream);
    oval(12,-9,1.6,1.6,cream);
    if(!flight)poly([0,-23,-5,-29,0,-35,5,-29],gold);
    c.restore();
  }
  function wheel(x,y) {
    c.save();c.translate(x,y);if(!still())c.rotate(s.clock*6);
    const ring=s.action?.second?'#ffd478':'#a7fce2';
    glow(0,0,45,'#ffba3dcc');oval(0,0,21,21,'#163839');oval(0,0,18,18,'#ffcf68',2);
    for(let i=0;i<3;i++) {
      poly([13,-22,23,-12,28,2,26,10,26,-2,21,-10,11,-17],ring);
      c.rotate(2*pi/3);
    }
    for(let i=0;i<6;i++) {
      poly([0,2,6,-10,0,-16,-4,-10],i%2?'#ee7929':'#ffb525');c.rotate(pi/3);
    }
    oval(0,0,6,6,'#fff4aa');c.restore();
  }
  function targets() {
    if(s.i===0) {
      footprint(s.zone,385,34,s.ready);
      if(s.open && !s.marks)glow(s.tx-40,292,52,'#ffc9467a');
      if(!s.open && !s.marks)poly([s.tx-182,386,s.tx-86,381,s.tx,383,s.tx-95,388],'#a52c209c');
    } else if(s.i===1) {
      footprint(s.zone,384,s.radius,s.ready);
      if(!s.action?.rear)bird(s.zone-s.spread,300,-1);
      if(!s.action?.front)bird(s.zone+s.spread,278,1);
    } else {
      const y=s.sendY-75;
      const q=(s.action?.t||0)*(s.known?1.24:1);
      const back=q>=.92;
      const row=s.action?s.catchY:s.sendY;
      for(let n=0;n<3;n++) {
        const v=still()?n/3:(s.clock*.69+n/3)%1;
        oval(244,row+3,40+29*v,7+9*v,back?'#88f7e9':'#f5d894',1.6);
      }
      c.save();
      poly([621,0,621,y-32],'#dec589',2);
      const elapsed=q-.764;
      if(s.marks && !still()) {
        c.translate(621,y-32);c.rotate(.49*sin(elapsed*21)*Math.exp(-elapsed*3));c.translate(-621,32-y);
      }
      poly([621,y-32,621,y-16],'#dec589',2);
      glow(621,y,36,s.marks?'#ffdd79d0':'#b298537e');
      oval(621,y+13,5,7,'#ffb64f');oval(621,y-13,13,12,'#8c561c');
      poly([607,y-12,635,y-12,638,y+3,643,y+9,599,y+9,604,y+3],'#bf7934');
      poly([605,y-8,625,y-8,605,y-3,603,y+5,636,y+5],'#ffe08c',2);
      c.restore();
      if(s.action && q<2.12) {
        const a=lamp(q);
        for(let i=9;i>0;i--) {
          const b=lamp(Math.max(0,q-i*.016));
          oval(b.x,b.y,10-i,10-i,back?'#88eede88':'#ffd25588');
        }
        wheel(a.x,a.y);
      }else if(!s.action || s.marks===2)wheel(288,s.y-77);
    }
  }
  function impacts() {
    for(const b of s.bursts) {
      const q=(s.clock-b.at)/.51;
      if(b.kind==='kick' && !still())bird(b.x,b.y,b.x<s.zone?-1:1,Math.max(.001,q));
      c.save();c.translate(b.x,b.y);c.globalAlpha*=1-q;
      glow(0,0,49*(1-q*.48),'#ffed9bd6');
      oval(0,0,12+q*48,10+q*39,'#ffeb9e',2.4);
      if(!still())for(let j=0;j<11;j++) {
        const a=j*2.4,r=(1-(1-q)**3)*(41+j%4*16);
        const x=Math.cos(a)*r,y=sin(a)*r*.77+27*q*q;
        poly([x*.46,y*.46,x+2,y-3,x+7,y+1,x,y+3],j%3===0?red:j%3===1?gold:cream);
      }
      c.restore();
    }
  }

  function lessonText() {
    const dir=s.mirror?'A':'D', lane=s.mirror?'W':'S', btn='E 或 '+s.def.key;
    if(s.phase==='locked')return ['尚待过招','过了晒衣巷前两阵，我才敢让你近这根棍。','E  回街上'];
    if(s.phase==='miss')return ['再来一手',s.miss,'E  再试    空格  重看示范'];
    if(s.phase==='turn')return ['换个方向','有点意思。换一边，再来一手！','即将换边    E  现在接招'];
    if(s.phase==='won') {
      if(api()?.native)return ['拆招得手','附卷《'+['倒拔垂杨柳','穿云连环踢','隔岸听雷'][s.i]+'》已入手，原招照旧向师傅请教。','E 回街　 Q 学艺可换招　 R 再切磋'];
      const keys=['L＋J','L＋K','长按 L'][s.i];
      const name=api()?.art?.(s.def.id);
      const note=api()?.swap?'已记入手札':name==='隔山叩'?'寸劲化作隔山叩，手札可切原招':s.known?'手札可换招':'已装上';
      return [s.known?'切磋得手':'学会了',s.known?'两边都稳，往后可别荒了这手功夫。':s.def.done,
        note+'  ·  '+keys+'    E  回街上    R  再切磋'];
    }
    const basic=[
      dir+'  靠近脚印，见抬棍按 '+btn+'  肘靠',
      dir+'  走进两燕之间，脚印亮时按 '+btn+'  翻剪',
      btn+'  送灯敲铃，再按住 '+lane+'  换排接灯'
    ][s.i];
    if(s.phase==='demo')return ['师傅示范',s.known?'来，过两手。头一趟照旧，下一趟换个方向。':s.def.say,s.i===0?'E  练开门炮　　Q  拆招学回风扫堂腿':'E  开练     '+basic];
    let detail=basic;
    if(s.i===2 && s.action)detail=s.ready?'稳住脚步，等灯回手。':'按住 '+lane+'  走进水纹，灯会自己回手。';
    else if(s.i!==2 && s.action)detail=s.i===0?'肘开门，肩送客。':'先蹬身后，再剪前方。';
    else if(s.i===0 && s.ready)detail='棍抬起来了！按 '+btn+'  贴身肘靠。';
    else if(s.i===1 && s.ready)detail='两燕都在脚边了！按 '+btn+'  翻身剪。';
    else if(s.i===0 && s.near && !s.open)detail='先别出拳。等棍抬起，脚印亮了再按 '+btn+'。';
    else if(s.i===1 && s.x>s.zone && !s.ready)detail=(s.mirror?'D':'A')+'  往回走，脚印亮时按 '+btn+'  翻剪';
    else if(s.i===2 && !s.ready)detail='按住 '+(s.mirror?'S':'W')+'  先对准铜铃，再按 '+btn+'。';
    return [s.known?'切磋  '+(s.score+1)+' / 2':'轮你上手',detail,'R  重来    空格  重看示范'];
  }
  function frame() {
    const [badge,line,hint]=lessonText();
    wash(27,21,316,72,'#142527ee');
    wash(39,29,39,55,s.def.ink);
    textM(58,45,'师',21,cream,'center',true);
    textM(58,69,'承',21,cream,'center',true);
    textM(92,39,s.def.place+'  ·  '+s.def.name,17,cream);
    textM(90,72,s.def.move,34,gold,'left',true);
    wash(775,24,154,47,s.phase==='won'?red:'#162528eb');
    textM(852,49,badge,23,cream,'center',true);
    wash(24,438,912,83,'#37241bc8');
    wash(22,434,914,83,'#f9e6bddf');
    if(typeof alleyView!=='undefined' && alleyView.paper)c.drawImage(alleyView.paper,29,438,900,77);
    else wash(29,438,900,77,'#f7e5c1ef');
    poly([163,448,163,505],'#9c693e91',1.4);
    textM(96,477,s.def.name,24,s.def.ink,'center',true,114);
    textM(181,462,line,22,black,'left',false,731);
    textM(181,493,hint,18,'#814128','left',false,622);
    textM(909,493,'Esc  离开',17,'#544839','right');
  }
  function draw(dt=0) {
    if(!s)return;
    for(let left=Number.isFinite(dt)?Math.min(dt,8):0;left>1e-8;) {
      const h=Math.min(left,1/60);
      advance(h);left-=h;
    }
    if(typeof c==='undefined')return;
    c.save();
    const shade=c.createLinearGradient(0,0,0,540);
    for(const [pos,col] of [[0,'#0a1a21b8'],[.36,'#41302a28'],[.72,'#1b24255a'],[1,'#0e201fdb']])shade.addColorStop(pos,col);
    c.fillStyle=shade;c.fillRect(0,0,960,540);
    c.save();
    if(s.mirror){c.translate(960,0);c.scale(-1,1)}
    glow(459,301,346,'#ffe7b34d');
    teacher();
    if(s.phase!=='locked')targets();
    student();impacts();
    c.restore();
    frame();
    c.restore();
  }
  return {open,control,draw,drawNPC,status};
})();
