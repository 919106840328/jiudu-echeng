// 纸影 · 折纸连掌 / 墨渡。行动只由 f.a 驱动。受击、擒拿、换场移除动作时不残留免伤。
const ink10 = (() => {
  const fold=.265, tell=.395, rise=.795, strike=1.225;
  const reach=76, lane=26, beat=.435, next=.855;
  const cap=t=>Math.min(1,Math.max(0,t));
  const ease=t=>(t=cap(t),t*t*(3-2*t));
  const blend=(x,y,t)=>x+(y-x)*t;
  const limitX=x=>Math.max(26,Math.min(scene.width-26,x));
  const limitY=y=>Math.max(scene.min,Math.min(502,y));
  const owns=f=>f?.role10==='ink' && f.kind==='paper';
  const able=f=>owns(f)&&f.hp>0&&!f.dying&&!f.gone&&!f.held&&!f.embed&&!f.flight&&
    !(f.z>0||f.stun>0||f.knock>0);
  function submerged(f){
    const a=f?.a;
    return !!(a?.ink10==='dive'&&able(f)&&!a.read&&a.t>=fold&&a.t<rise);
  }

  function route(a,t){
    const u=ease((t-fold)/(rise-fold)), bow=Math.sin(Math.PI*u);
    return [limitX(blend(a.fromX,a.x,u)+a.drift*bow),limitY(blend(a.fromY,a.y,u)+a.bend*bow)];
  }
  // 可移动时才申请一次主攻权。面前不足半身位时不钻到墙角或身后，改出连掌。
  function begin(f,p,dive){
    const side=p.dir===-1?-1:1;
    const x=dive?limitX(p.x+side*57):f.x, y=dive?limitY(p.y):f.y;
    const dir=dive?-side:f.dir;
    const a={kind:'jab',ink10:dive?'dive':'pair',t:0,wind:dive?strike:beat,
      dur:dive?strike+.89:next+.62,did:false,dir,fromX:f.x,fromY:f.y,x,y,
      startDir:f.dir,part:1,read:false,connected:false};
    if(dive){
      const top=Math.min(y,f.y)-scene.min,bottom=502-Math.max(y,f.y);
      a.bend=(top>bottom?-1:1)*Math.min(Math.max(top,bottom),Math.abs(x-f.x)<104?49:28);
      a.drift=side*(Math.abs(x-f.x)<92?38:9);
    }
    if(!yard.claim(f))return false;
    f.a=a;
    f.pair10=dive;
    f.vx=0;
    f.walking=false;
    cue23('cloth',.22,dive?.76:1.32);
    return true;
  }
  function tap(f,p,a){
    a.did=true;
    if(a.read)return;
    const heavy=a.ink10==='dive'||a.part===2;
    cue23('swing',heavy?.25:.18,heavy?.94:1.29);
    tone(heavy?198:270,.095,'triangle',.085,86);
    const dx=(p.x-f.x)*a.dir;
    if(p.hp<=0||dx<0||dx>=reach||Math.abs(p.y-f.y)>=lane||p.z>=59)return;
    const before=p.hp;
    hurtP(a.ink10==='dive'?10:a.part===1?6:8,f.x,false,f.streetTier);
    if(p.hp<before)a.connected=true;
  }
  function advance(f,p,dt){
    const a=f.a, t0=a.t;
    a.t+=dt;
    const t=a.t;
    f.walking=false;
    if(a.ink10==='dive'){
      if(t0<fold&&t>=fold){
        cue23('cloth',.17,.58);
        noiseLayer(.097,630,.084);
        tone(298,.09,'sine',.12,82);
      }
      if(t0<tell&&t>=tell)tone(422,.096,'sine',.084,698);
      if(t0<rise&&t>=rise){
        cue23('step',.16,.83);
        cue23('cloth',.23,1.18);
        noiseLayer(.108,1240,.077);
      }
      [f.x,f.y]=route(a,t);
      f.dir=t<fold?a.startDir:a.dir;
    }else{
      f.x=limitX(a.x); f.y=limitY(a.y); f.dir=a.dir;
    }
    // 每一掌只结算一次。保留原生九帧借风和玩家受击保护，第一掌被读破就取消追掌。
    if(!a.did&&t>=a.wind)tap(f,p,a);
    if(f.a!==a)return;
    if(a.ink10==='pair'&&a.part===1&&t>=beat+.108&&!a.read){
      a.part=2; a.wind=next; a.kind='jab2'; a.did=false;
      cue23('cloth',.16,.91);
      if(t>=a.wind)tap(f,p,a);
    }
    if(f.a!==a)return;
    if(!a.did&&!a.read&&t<a.wind&&t>=a.wind-.15&&t0<a.wind-.15){
      cue23('cloth',.13,1.55);
      tone(618,.061,'sine',.06,947);
    }
    if(t>=a.dur){
      f.a=null;
      f.cd=Math.max(f.cd,a.connected?.88:.54);
    }
  }
  function step(f,p,dt){
    if(!owns(f))return false;
    if(!able(f)){
      if(f.a?.ink10)f.a=null;
      return true;
    }
    if(f.a){
      if(f.a.ink10)advance(f,p,dt);
      return true;
    }
    const dx=p.x-f.x,dy=p.y-f.y,ax=Math.abs(dx),ay=Math.abs(dy);
    const front=p.dir===-1?-1:1;
    f.dir=Math.sign(dx)||-front;
    const dive=!f.pair10&&(limitX(p.x+front*57)-p.x)*front>=34;
    if(f.cd<=0&&p.hp>0&&(dive?ax<320&&ay<124:ax<64&&ay<20)){
      if(begin(f,p,dive))return true;
    }
    const gap=dive?134:52;
    const sx=ax>gap+6?f.dir:ax<gap-14?-f.dir:0;
    const sy=ay>(dive?31:6)?Math.sign(dy):0;
    const speed=90*dt/(sx&&sy?1.25:1);
    const x=limitX(f.x+sx*speed),y=limitY(f.y+sy*speed*.89);
    f.walking=Math.abs(x-f.x)+Math.abs(y-f.y)>.001;
    if(f.walking)f.walk+=dt*10;
    f.x=x;f.y=y;
    return true;
  }

  const black='#111623', indigo='#253356', milk='#ffe9b8', red='#ca4328', white='#f9f4db';
  const reduced=()=>typeof softMotion!=='undefined'&&softMotion;
  const randInk=i=>.5+.5*Math.sin(8.19*i+1.2);
  function path([x,y,...points],fill,line,width=1){
    c.beginPath();c.moveTo(x,y);
    for(const p of points){
      if(p.length===2)c.lineTo(...p);
      else if(p.length===4)c.quadraticCurveTo(...p);
      else c.bezierCurveTo(...p);
    }
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke();}
  }
  function oval(x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function fleck(x,y,angle,s,turned=false){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
    path([-6,-2,[5,-3],[3,2],[-5,3]],turned?'#b2c8ce':white,'#242031',.75);
    path([-6,-2,[-1,-.4],[-5,3]],turned?indigo:'#bfa37e');
    path([0,-1.8,[2,-1],[1,1.5],[-.8,.7]],red);
    c.restore();
  }
  // 同一块墨洇的颜色从外向内加深。笔锋和缺口固定在纸面，只有反光随波移动。
  function poolInk(x,y,w,depthY,t,opacity){
    if(opacity<=0||w<=0)return;
    c.save();c.globalAlpha*=opacity;c.translate(x,y);c.scale(w/38,depthY/12);
    for(let layer=0;layer<3;layer++){
      c.fillStyle=['#22263856','#1d2638b8','#101525'][layer];
      c.beginPath();
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24,r=1.12-.133*layer+.122*Math.sin(6*a+layer)+randInk(i)*.14;
        const u=36*r*Math.cos(a),v=11*r*Math.sin(a);
        if(!i)c.moveTo(u,v);else c.lineTo(u,v);
      }
      c.closePath();c.fill();
    }
    const q=reduced()?0:Math.sin(t*13);
    path([-34,0,[-21,-13,9,-9],[22,-6],[-21,-9,-34,0]],'#70829f8c');
    path([-24,6,[-3,12,21,6],[8,12,-23,8]],'#7a9faa');
    path([-19,-1,[0,-6,16+q*4,-2],[1,-4,-19,0]],'#b9d9cd');
    path([3,4,[12,5,24+q*2,1],[18,6,3,4]],'#9cbbb8');
    for(let i=0;i<8;i++)oval((i%2?-1:1)*(33+randInk(i)*12),(i*17%19)-9,1+randInk(2*i)*2,.5+randInk(i),black);
    c.restore();
  }
  // 锁定足点与实际命中范围共用世界坐标，按当前深度反投回脚底，画面近远都不漂移。
  function local(f,x,y){
    const s=depth(f.y);
    return [(proj(x,y)-proj(f.x,f.y))/s,(sightY(y)-sightY(f.y))/s];
  }
  function wakeInk(f,a){
    const start=Math.max(fold,a.t-.235),end=Math.min(a.t,rise);
    if(start>=end)return;
    const n=reduced()?5:14;
    const edge=[],inner=[],shine=[];
    for(let i=0;i<=n;i++){
      const u=i/n,t=blend(start,end,u);
      const [x,y]=local(f,...route(a,t));
      const [x0,y0]=local(f,...route(a,t-.006)),[x1,y1]=local(f,...route(a,t+.006));
      const l=Math.hypot(x1-x0,y1-y0)||1;
      const nx=-(y1-y0)/l,ny=(x1-x0)/l;
      const half=(2+u*10)*(1+.17*Math.sin(34*t));
      edge.push([x+nx*half,y+ny*half*.6]);
      inner.unshift([x-nx*half,y-ny*half*.6]);
      shine.push([x+nx*half*.56,y+ny*half*.33]);
      if(i%3===0&&!reduced()){
        oval(x+nx*half*1.6,y+ny*half*1.25,1.45,.9,black);
        oval(x-nx*(half+7),y-ny*(half+7)*.67,1.9,.65,'#283950bf');
      }
    }
    c.save();c.globalAlpha*=cap((rise+.18-a.t)/.18);
    const [first,...rest]=edge;
    path([...first,...rest,...inner],'#172139ac','#36495b7a',2.15);
    path([...shine[1],...shine.slice(2,n-2)],null,'#bfded2ae',.88);
    c.restore();
  }
  // 水面的朱纹狐眼，显形前就能认出这团墨是纸影。
  function reflection(t){
    c.save();c.translate(0,reduced()?0:Math.sin(12*t));c.scale(1,.7);
    path([-13,-10,[-5,-5],[6,-5],[13,-10],[10,1],[0,10],[-10,1]],'#eee6cdc9',black,1);
    for(const d of [1,-1]){
      c.save();c.scale(d,1);
      path([2,3,[7,3,9,-2],[3,-1,2,3]],black);
      path([2,-3,[7,-2],[11,-7],[8,-2]],'#b02925');
      c.restore();
    }
    path([-15,3,[10,6,17,2],[11,7,-15,3]],'#83abac');
    c.restore();
  }
  function warning(f,a){
    const dive=a.ink10==='dive';
    if(a.did||a.read||dive&&a.t<tell)return;
    const u=cap((a.t-(dive?tell:a.part===1?0:beat+.108))/(dive?strike-tell:a.part===1?beat:next-beat-.108));
    const hot=cap(1-(a.wind-a.t)/.15);
    const ground=(x,y)=>local(f,limitX(a.x+x*a.dir),limitY(a.y+y));
    c.save(); c.globalAlpha*=Math.min(1,.35+u*1.6);
    const [x,y]=ground(0,0);
    if(dive&&a.t<rise){
      const k=ease((a.t-tell)/.19);
      poolInk(x,y,9+24*k,3+8*k,a.t,.79);
      path([x-17,y-3,[x-9,y-13,x+8,y-10],[x+12,y-8],[x-4,y-13,x-17,y-3]],milk);
    }
    // 散锋两笔落在纵深边缘，朱砂由脚向出掌方向漫开。
    const wash=c.createLinearGradient(x,y,...ground(reach,0));
    wash.addColorStop(0,'#a0392711');wash.addColorStop(.57,'#d4381837');wash.addColorStop(1,'#ff712409');
    path([...ground(0,-lane),ground(62,-lane),ground(reach,-20),ground(reach,17),
      ground(65,lane),ground(0,lane)],wash);
    for(const s of [-1,1]){
      const line=(n,off=0)=>ground(n,s*(lane-off));
      const tip=reach*(.16+.84*u);
      path([...line(0,2),line(21),line(49,.5),line(reach),line(67,3),line(43,2),
        line(22,5),line(24,3)],'#76241cce');
      path([...line(3,1),line(tip),line(.67*tip,3.2),line(12,3)],hot?milk:'#fa8250');
      path([...line(32,4),line(54,3),line(38,5)],'#ffd284');
      path([...line(67,5),line(reach),line(72,7)],red);
      if(!reduced())for(let i=0;i<4;i++)oval(...line(12+i*15,6*randInk(i)),1.2,.6,'#8d321c');
    }
    // 前方一笔收尖，双色飞白留出路面纹理。
    path([...ground(0,-1),ground(47,-3),ground(61,-9),ground(reach,0),ground(52,8),
      ground(58,4),ground(14,2)],'#832819bc');
    path([...ground(1,0),ground(52,-1),ground(60,-5),ground(reach,0),ground(59,4),ground(60,1)],
      hot?milk:'#ffb660');
    path([...ground(24,4),ground(53,2),ground(43,5)],'#f67540');
    c.restore();
  }
  function shards(t,up){
    const n=reduced()?3:9;
    c.save(); c.globalAlpha*=Math.sin(Math.PI*cap(t));
    for(let i=0;i<n;i++){
      const d=i%2?-1:1,u=(up?t:1-t);
      const x=d*(9+randInk(i)*36)*(up?.5+u:.38+u),y=-5-u*(19+73*randInk(i+4));
      if(i%3)fleck(x,y,i+u*4,.67+.41*randInk(i+3),i%2);
      else oval(x,y,1.34,2.6,black);
    }
    c.restore();
  }
  function skirts(t){
    c.save();c.globalAlpha*=Math.sin(Math.PI*cap(t));
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      const y=-20-50*t;
      path([1,0,[22,-8,16,y,38,y-4],[26,y-3,26,y+13],[31,y+4,37,y+1],
        [18,y+32,40,-11,17,1]],'#172138e8');
      path([17,-2,[27,-18,17,y+8,34,y],[18,y+6,28,-19,17,-2]],'#b1c9c1cc');
      c.restore();
    }
    c.restore();
  }
  // 保留图集的每一笔明暗、面具、绣边与金铃。只在首次用到该动作时为蓝衣分色，
  // 纸白收在帽檐和袍片上，裤脚沉墨，青绦改成朱砂。每格单独缓存，不改公共图集。
  const robes=new Map();
  function paperFrame(sheet,i,rect){
    const key=rect?sheet+'@'+rect[0]+'_'+rect[1]:sheet+i;
    if(robes.has(key))return robes.get(key);
    const [sx,sy,r,b]=rect||rects[sheet][i],w=r-sx,h=b-sy;
    const card=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):
      typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(w,h);
    card.width=w;card.height=h;
    const ctx=card.getContext('2d');
    ctx.drawImage(images[sheet],sx,sy,w,h,0,0,w,h);
    let frame;
    try{frame=ctx.getImageData(0,0,w,h);}
    catch(e){
      // file: 直接看散装图集时，部分浏览器会禁止读取像素。
      if(e.name!=='SecurityError')throw e;
      ctx.clearRect(0,0,w,h);
      ctx.filter='grayscale(94%) sepia(16%) contrast(133%) brightness(325%)';
      ctx.drawImage(images[sheet],sx,sy,w,h,0,0,w,h);
    }
    if(frame){
      const a=frame.data;
      for(let j=0;j<a.length;j+=4){
        if(!a[j+3])continue;
        const R=a[j],G=a[j+1],B=a[j+2],y=(j>>2)/w/h,L=.28*R+.61*G+.11*B;
        if(G-R>28&&B>G-13&&y>.33){
          a[j]=21+G*1.08;a[j+1]=G*.39;a[j+2]=G*.24;
        }else if(B>R+6&&B>G+3){
          const edge=1-ease((y-(sheet==='duel'?.6:.61))/.13);
          const fiber=(((j>>2)*53+Math.floor(j/4/w)*9)%23-11)*.66;
          const k=ease((L-21)/52)*edge,tone=12+L*.64;
          const paper=blend(tone,Math.min(252,215+L*.38+fiber),k);
          a[j]=paper-5+5*k;
          a[j+1]=paper-10*k;
          a[j+2]=paper+6-42*k;
        }
      }
      ctx.putImageData(frame,0,0);
    }
    robes.set(key,card);
    return card;
  }
  function garment(sheet,i,size){
    const [x,y,r,b,mid=(x+r)/2]=rects[sheet][i];
    c.drawImage(paperFrame(sheet,i),Math.round((x-mid)*size),Math.round((y-b+7)*size),
      Math.round((r-x)*size),Math.round((b-y)*size));
  }
  function drift(f,poseInfo){
    if(!poseInfo||!['duel','masks'].includes(poseInfo[0])||poseInfo[1]>1||f.reacting||f.exit21)return false;
    const [sheet,i,size,bob,flip]=poseInfo;
    const t=reduced()?.33:ambient+(f.id||0)*.39;
    c.save();c.translate(0,bob-f.z);c.scale(f.dir*flip,1);
    const lean=f.walking?1:0;
    path([-10,-2,[-23,-5,-43,-3],[-32,-1],[-55,1],[-19,1],[1,-1]],'#142538b3');
    for(let j=0;j<3;j++){
      const q=(t*(lean?.96:.54)+j/3)%1;
      c.save();c.globalAlpha*=Math.sin(q*Math.PI);
      const x=-17-q*(25+9*lean),y=-60+27*q+6*Math.sin(7*q);
      fleck(x,y,q*5+.45,.92-.25*j,j===2);
      oval(x-3,y+7,1.7,.8,black);
      c.restore();
    }
    garment(sheet,i,size);
    c.restore();
    return true;
  }

  function crouch(){
    garment('duel',0,99/249);
  }
  // 每一折都有自己的铰线。先收膝，再折肩和面具，出墨时按相反顺序展纸。
  function panels(open){
    if(open<=0)return;
    if(open>=1){crouch();return;}
    let x=0,y=0;
    for(let i=0;i<5;i++){
      const k=ease((open-i*.054)/.784),h=.06+.94*k;
      const dx=(i%2?-1:1)*13*(1-k);
      c.save();
      c.translate(x,y);
      c.transform(1,0,-dx/17,h,0,0);
      c.beginPath();c.rect(-54,-17.3,108,17.7);c.clip();
      c.translate(0,17*i);
      crouch();
      c.restore();
      if(k<1){
        const r=1-k;
        c.save();c.globalAlpha*=r;
        path([x-25,y,[x+dx-20,y-17*h],[x+dx+25,y-17*h],[x+27,y]],i%2?'#101b34cc':'#829cad94');
        path([x-22,y,[x+22,y]],null,'#e9debd',1.12);
        c.restore();
      }
      x+=dx;y-=17*h;
    }
  }
  function warningPalm(a){
    const q=cap(1-(a.wind-a.t)/.27);
    const hot=cap(1-(a.wind-a.t)/.15);
    c.save();c.globalAlpha*=.45+.55*q;
    c.translate(40,-21);
    oval(0,0,5+8*q,4+7*q,'#f368325c');
    path([-8,-3,[1,-5],[8,0],[2,5],[-6,3]],red);
    path([-8,-3,[-2,0],[8,0],[1,-4]],milk);
    if(hot>0){
      path([-14,0,[0,-1.6],[14,0],[0,1.6]],white);
      path([0,-11,[-1.6,0],[0,10],[1.6,0]],white);
    }
    c.restore();
  }
  // 用袍袖原画接掌，齐指上挑、二掌下切。掌心朱印与地上同色。
  function palm(a,t){
    const cut=a.part===2;
    const ext=ease(t/.048)*ease((.204-t)/.097);
    const lift=(cut?1:-1)*6*ext;
    c.save();c.translate(4*ext,0);
    c.save();c.beginPath();c.rect(-66,-119,91,126);c.rect(24,-51,32,58);c.clip();
    garment('masks',2,99/254);
    c.restore();
    c.translate(23,-70);c.rotate(lift/23);c.translate(-23,70);
    c.beginPath();c.rect(23,-84,24,26);c.clip();
    garment('masks',2,99/254);
    c.restore();
    c.save();c.translate(45+4*ext,-70+lift);c.rotate(cut?.72:-.23);
    path([-2,-4,[1,-4],[3,-7,4,-4],[7,-12,9,-11],[9,-9],[11,-10,11,-8],
      [10,-5],[12,-6,12,-4],[10,2,6,4],[-1,4]],'#f1b776','#201826',1.38);
    path([1,-3,[5,-5,7,-1],[6,3],[1,4]],'#783726');
    path([6,-5,[8,-9]],null,'#ffdfa2',1);
    path([7,-3,[10,-7]],null,'#a35938',.65);
    path([-2,-4,[1,-4],[2,4],[-1,4]],'#d19e4a',black,.7);
    path([2,0,[5,-2],[7,1],[4,3]],red);
    c.restore();
    const u=cap(t/.216);
    c.save(); c.globalAlpha*=1-u*u;
    c.translate(4*ext,lift);
    if(cut){c.translate(0,-132);c.scale(1,-1);}
    path([27,-46,[59,-46,74,-68,65,-91],[78,-66,66,-43,27,-46]],'#131522de');
    path([21,-43,[57,-47,72,-66,65,-84],[72,-58,54,-41,21,-43]],'#ffdca1');
    path([49,-48,[64,-58,67,-77],[68,-54,49,-48]],'#e06333');
    path([49,-71,[75,-72],[51,-68]],white);
    if(!reduced())for(let i=0;i<5;i++){
      const dx=(i*5-6)*u;
      fleck(55+dx,-60-(i-1)*9*u-6*u,i+u*3,.62-i*.05,i%2);
    }
    c.restore();
  }
  function draw(f,poseInfo){
    if(!able(f))return false;
    const a=f.a;
    if(!a)return drift(f,poseInfo);
    if(!a.ink10)return false;
    const t=a.t, dive=a.ink10==='dive', age=t-a.wind;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    if(dive&&t>=fold&&t<rise+.19)wakeInk(f,a);
    if(dive&&t<strike+.33){
      const width=cap(t/.185)*cap((strike+.33-t)/.47);
      poolInk(0,0,width*37,width*12,t,Math.min(.95,width*2));
    }
    warning(f,a);
    c.scale(f.dir,1);
    if(dive&&t<rise+.227){
      if(t<fold){
        const q=ease((t-.045)/(fold-.045));
        panels(1-q);
        shards(q,false);skirts(1-q);
      }else if(t<rise){
        reflection(t);
        const u=cap((t-fold)/(rise-fold));
        if(!reduced())for(let i=0;i<3;i++){
          const k=(u*1.8+i*.32)%1;
          fleck((i-1)*18-k*8,-4-Math.sin(Math.PI*k)*14,i+k*3,.54,true);
        }
      }else{
        const q=cap((t-rise)/.227);
        panels(.28+.72*ease(q));skirts(q);shards(q,true);
      }
    }else if(age<0){
      const q=cap(1+age/.22);
      c.save();c.translate(-4*q,0);crouch();c.restore();
      if(!a.read)warningPalm(a);
    }else if(age<.198&&!a.read){
      palm(a,age);
    }else if(t<a.dur-.14){
      const fallen=ease((age-.17)/.123);
      c.translate(5*fallen,0);crouch();
      if(!reduced()&&age<.65){
        c.globalAlpha*=cap(1-(age-.24)/.41);
        fleck(18+12*age,-30+38*age,age*5,.78);
      }
    }else{
      garment('masks',0,99/254);
    }
    c.restore();
    return true;
  }
  return {step,draw,submerged,paperFrame};
})();
