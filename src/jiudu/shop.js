// 九渡小游 · 翻页漫画屋 / 楼上录像厅。
// This module owns only browsing, the drawings and the demonstration clock.
// Book purchases go through journey93.learn. The host resolves every bout.
const cityShop=(()=>{
  const shelf=[
    ['backheel','K','转身扫过两侧，解开夹击。','#883e2c'],
    ['hammer','J','进半步出重拳，再接拳腿。','#a54c26'],
    ['drive','L ＋ J','直冲同一排，撞开前方对手。','#21595c'],
    ['twist','L ＋ K','旋踢挑空，跳起来接拳。','#355878'],
    ['meteor','空中 L','向前俯冲砸地，震开落点两侧。','#743e52'],
    ['sun','长按 L 再松开','指劲命中后炸开，波及同排对手。','#93421b'],
    ['hundred','J','快拳贴身，再接一拳一腿可挑空。','#93281f'],
    ['lowSlide','K','避开高位攻击，从下盘切入。','#126255']
  ];
  const lessons=[
    ['轻点 L 抓住，再按 J','贴近对手','轻点 L 抓头','按 J 打中'],
    ['空中按 J 或 K 命中','对准同一排','空格起跳','空中按 K'],
    ['气功打中后，三秒内近身 J 命中','长按 L 蓄气','松开 L 命中','三秒内近身 J']
  ];
  const numerals='壹贰叁肆伍陆柒捌';
  let floor=0,book=0,tape=0,age=0,play=0,paused=false,slow=false,turn=0,side=1;
  let notice='',until=0,purchased=-10,volumes,series;
  const host=()=>typeof journey93==='undefined'?null:journey93;
  const sound=(name,v=.2,p=1)=>{if(typeof cue23==='function')cue23(name,v,p)};
  const calm=()=>typeof softMotion!=='undefined'&&softMotion;
  const clamp01=q=>Math.max(0,Math.min(1,q));
  const ease=(v,a,b)=>{const u=clamp01((v-a)/(b-a));return u*u*(3-2*u)};
  const rot=(n,k)=>(n%k+k)%k;
  const pi=Math.PI;
  const grain=i=>{const x=Math.sin(71.3*i)*817.29;return x-Math.floor(x)};
  function catalogue(){
    if(volumes)return;
    volumes=shelf.map(([id,code,tip,hue])=>{
      const slot=moveKeys.findIndex(row=>row.includes(id)),j=moveKeys[slot].indexOf(id);
      const [name,price]=books[slot][2][j];
      if(!(price>0))throw Error('Missing shop price '+id);
      return {id,code,tip,hue,name,price,slot,title:bookNames[slot][j],cover:(slot*3+j)%16};
    });
    series=lessons.map(([goal,...parts],i)=>{
      const [title,,,slot,j]=tapes[i];
      return {title,slot,id:moveKeys[slot][j],name:books[slot][2][j][0],goal,parts};
    });
  }
  const coins=()=>host()?.coins?.()??0;
  const known=id=>!!host()?.known?.(id);
  function quote(i){
    if(known(series[i].id))return 0;
    return host()?.tapePrice?.(i)??(series.some(v=>known(v.id))?10:0);
  }
  const current=()=>floor?series[tape]:volumes[book];
  function status(){
    catalogue();const v=current(),money=coins(),price=floor?quote(tape):v.price;
    const locked=floor&&host()?.wins?.()===0;
    return {locked,floor,index:floor?tape:book,id:v.id,name:v.name,price,coins:money,known:known(v.id),
      canEnter:floor?!locked&&money>=price:!known(v.id)&&money>=price,paused,slow,frame:Math.floor(play*60),
      message:until>age?notice:''};
  }
  function open(i,tapeIndex=0){
    catalogue();floor=i===1?1:0;
    if(floor)tape=Number.isInteger(tapeIndex)&&tapeIndex>=0&&tapeIndex<3?tapeIndex:0;
    play=age=turn=until=0;notice='';paused=slow=false;purchased=-10;
  }
  function say(s){notice=s;until=age+1.6}
  function choose(step){
    side=step;
    if(floor)tape=rot(tape+step,3);else book=rot(book+step,volumes.length);
    turn=calm()?0:.26;play=until=0;purchased=-10;paused=false;
    sound(floor?'wood':'cloth',.23,floor?1.26:1.55);
  }
  function control(k,on=true){
    if(!on)return;
    if(k==='Escape'||k==='KeyM')return 'exit';
    if(k==='KeyQ'&&floor)return 'reels';
    if(k==='KeyW'||k==='KeyA')return choose(-1);
    if(k==='KeyS'||k==='KeyD')return choose(1);
    if(k==='Space'){paused=!paused;sound('wood',.12,1.22);return}
    if(k==='KeyF'){slow=!slow;return}
    if(k==='KeyR'||k==='KeyJ'){play=0;paused=false;sound('cloth',.15,1.3);return}
    if(k!=='KeyE'&&k!=='Enter')return;
    const q=status();
    if(q.locked){say('过首阵后再来');sound('wood',.2,.72);return}
    if(!floor&&q.known){say('这本已经学会了');return}
    if(q.price>q.coins){
      say('还差 '+(q.price-q.coins)+' 钱');sound('wood',.2,.72);return;
    }
    if(floor)return 'tape'+tape;
    if(host()?.learn?.(q.id,'买书',q.price)){
      purchased=age;say('已收入拳谱');sound('wood',.32,.95);
    }else say('未购入，请再确认');
  }

  const ink='#222928',warm='#f9e9bd',gold='#ffd692',red='#a03222';
  const face='"STXingkai","KaiTi","STKaiti",serif',kai='"KaiTi","STKaiti",serif';
  function text(x,y,s,n,col=ink,a='left',font=kai){
    c.font='bold '+n+'px '+font;c.textAlign=a;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y);
  }
  function tint(x,y,u,v,...cs){
    const g=c.createLinearGradient(x,y,u,v);
    cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g;
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fill()}
  function path(a,col,stroke=0){
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}
    else {c.closePath();c.fillStyle=col;c.fill()}
  }
  function pane(x,y,w,h,r,col){
    c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);
    c.closePath();if(col){c.fillStyle=col;c.fill()}
  }
  function wash(x,y,w,h,col){
    path([x+6,y,x+w-5,y+.7,x+w,y+h*.34,x+w-7,y+h*.69,x+w,y+h-1,x+1,y+h,x+5,y+h*.45,x,y+h*.19],col);
    for(let i=0;i<14;i++){
      const n=grain(i+7),v=y+2+grain(i+6)*(h-4);
      rect(x-3*n,v,11*n+3,1,col);rect(x+w-9,v,10*n+3,1,col);
    }
  }
  function stamp(x,y,label,col){
    c.save();c.translate(x,y);c.rotate(-.08);
    rect(-24,-12,48,24,col);c.strokeStyle='#ffdea4';c.lineWidth=1;c.strokeRect(-22,-10,44,20);
    text(0,1,label,15,warm,'center');c.restore();
  }
  function art(name,x,y,w,h,u,v,b,e){
    const im=typeof images==='undefined'?null:images[name];
    if(im)c.drawImage(im,x,y,w,h,u,v,b,e);
  }
  function figure(name,n,x,y,s=1,d=1,angle=0){
    if(typeof rects==='undefined'||!rects[name])return;
    const [l,t,r,b,mid=(l+r)/2]=rects[name][n];
    c.save();c.translate(x,y);c.scale(d*s,s);c.rotate(angle);
    art(name,l,t,r-l,b-t,l-mid,t-b,r-l,b-t);c.restore();
  }
  function item(i,x,y,s,tilt=0){
    c.save();c.translate(x,y);c.rotate(tilt);figure('items',i,0,s/2,s/362);c.restore();
  }
  function drawNPC(i,t=0){
    c.save();
    try{
      const a=calm()?0:Math.sin(t*2.7+i);
      // The originals already hold the comic and the cassette. Breathe
      // from the foot pivot so neither merchant slides on the pavement.
      c.scale(1,1+a*.005);
      figure('neighbors',i===0?1:4,0,1,i===0?.254:.257,1,a*.009);
    }finally{c.restore()}
  }

  // 500 × 246 illustration. Contact, ground shadow and ink all share
  // the same pose clock. No live player or foe is moved for these scenes.
  const length=()=>floor?[3.05,2.85,4.24][tape]:2.36;
  const foot=211;
  function actor(x,y,sheet,n,d=1,tilt=0){
    const jump=foot-y;
    oval(x,foot,41-jump*.13,6,'#28161074');
    figure(sheet,n,x,y,sheet==='tech'?.402:.431,d,tilt);
  }
  function foe(x,dt,d=-1,lift=0,stagger=false){
    const q=ease(dt,0,.32),z=lift*Math.sin(pi*clamp01(dt/.58));
    x-=d*34*q;
    oval(x,foot,32,5,'#2c221d80');
    figure('masks',dt<0&&!stagger?0:3,x,foot-z,.425,d,stagger?-.11:-.18*q);
  }
  function burst(x,y,dt,col){
    if(dt<0||dt>.31)return;
    const q=dt/.31;
    c.save();c.translate(x,y);c.globalAlpha*=1-q;
    for(let i=0;i<14;i++){
      c.rotate(2.4);
      const n=(26+grain(i+34)*41)*(.36+.83*q);
      path([8*q,-3,n,0,9*q,3],i%3?warm:col);
    }
    c.restore();
  }
  function wake(x,y,w,col){
    path([x-w,y+12,x-35,y-5,x+4,y,x-13,y+4],col);
    path([x-w*1.1,y+16,x-16,y+5,x-9,y+8],'#fff4cd');
  }
  function spin(x,y,t,col){
    if(t<0||t>1)return;
    for(let k=0;k<3;k++){
      const pts=[];
      for(let j=0;j<20;j++){
        const a=t*pi*2+j*.223;
        pts.push(x+Math.cos(a)*(121-k*5),y+Math.sin(a)*31-k*3);
      }
      path(pts,k===1?'#fff5ce':col,k===2?1:4);
    }
  }
  function bolt(t,x,end,col){
    if(t<0||t>.41)return;
    const u=x+(end-x)*t/.41;
    c.save();c.translate(u,143);
    wake(6,0,Math.min(126,u-x+22),col);
    oval(0,0,19,10,col);oval(2,-1,13,6,'#fff8cd');
    path([-26,-6,9,-9,26,0,0,-4],warm);c.restore();
  }
  function beam(t){
    if(t<0||t>.76)return;
    const tip=177+201*clamp01(t/.41),tail=166+211*ease(t,.40,.76);
    c.save();c.globalAlpha*=1-ease(t,.47,.76);
    for(let i=0;i<4;i++){
      const h=[18,13,9,3][i],dy=Math.sin(t*21+i*.44)*3;
      const mid=(tail+tip)*.5;
      c.beginPath();c.moveTo(tail,145+dy);
      c.bezierCurveTo(mid,143-h*1.3,tip-h,145-h*1.5,tip+6,143);
      c.quadraticCurveTo(tip-h,145+h*1.7,mid,144+h*.6);
      c.quadraticCurveTo(mid-31,145+h,tail,145+dy);
      c.fillStyle=['#113746c5','#469c92','#a9f3cf','#fffee1'][i];c.fill();
    }
    if(!calm())for(let j=0;j<8;j++){
      const x=tail+(tip-tail)*grain(j+2),y=144+Math.sin(j*4+10*t)*21;
      path([x-27,y+3,x,y,x+10,y+1],'#fff4c9');
    }
    c.restore();
  }
  function bookDemo(t){
    const hue=volumes[book].hue,id=volumes[book].id;
    const strike=t-.98,ready=t<.46,rest=t>1.59;
    if(id==='hundred'){
      const x=171+41*ease(t,.47,.95);
      foe(284,t-1.11,-1,0,t>=.89&&t<1.04);
      actor(x,foot,'boxing',ready||rest?0:t<.78?2:t<1?1:t<1.10?2:t<1.31?5:6);
      if(!ready&&!rest)wake(x+19,132,48+9*Math.sin(t*7),hue);
      burst(266,129,t-.89,hue);burst(275,137,t-1.11,hue);
    }else if(id==='lowSlide'){
      const x=123+136*ease(t,.53,1.14);
      foe(313,t-1.06);
      if(t<.68||t>1.36)actor(x,foot,'hero',ready||rest?0:15);
      else {actor(x,foot,'tech',7);wake(x-20,foot-7,83,hue)}
      burst(310,foot-12,t-1.06,hue);
    }else if(id==='backheel'||id==='twist'){
      const lift=id==='twist'?53:0;
      const back=t>=1.19&&t<1.46;
      foe(338,strike,-1,lift);foe(161,t-1.22,1,lift);
      const z=lift*.43*Math.sin(pi*clamp01((t-.8)/.72));
      if(ready||rest)actor(250,foot,'hero',0);
      else if(t<.93||t>1.46)actor(250,foot-z,'motion',8);
      else if(t>=1.11&&t<1.19)actor(250,foot-z,'motion',9);
      else actor(250,foot-z,'tech',11,back?-1:1);
      spin(250,151-z,(t-.82)/.72,hue);
      burst(331,117-z,strike,hue);burst(169,117-z,t-1.22,hue);
    }else if(id==='meteor'){
      const lift=ease(t,.32,.82)*(1-ease(t,.85,1.18)),q=ease(t,.61,1.18);
      const x=130+145*q;
      foe(323,t-1.18,-1,52);
      actor(x,foot-lift*73,'hero',t<.28||rest?0:t<.42||t>=1.18?15:t<.87?12:11,1,t>=.87&&t<1.18?.28:0);
      if(t>=.87&&t<1.18){c.save();c.translate(x,foot-lift*73-48);c.rotate(.7);wake(0,0,99,hue);c.restore()}
      spin(274,foot,(t-1.16)/.41,hue);burst(291,191,t-1.18,hue);
    }else if(id==='sun'){
      foe(391,t-1.39);
      actor(116,foot,'motion',ready||rest?0:t<.98?1:3);
      if(t>.51&&t<.98)oval(154,151,(t-.51)*34,(t-.51)*25,hue);
      bolt(strike,183,371,hue);burst(383,143,t-1.39,hue);
    }else{
      const dash=id==='drive',q=ease(t,.77,1.07);
      const x=dash?94+151*q:179+31*q;
      if(dash&&q>0&&q<1)wake(x-1,151,108*q,hue);
      foe(dash?312:267,strike);
      if(ready||rest)actor(x,foot,'hero',0);
      else if(dash)actor(x,foot,'motion',t<.88?13:t<1.36?14:12);
      else actor(x,foot,'boxing',t<.94?2:t<1.24?3:1);
      burst(dash?300:259,146,strike,hue);
    }
  }
  function gripDemo(t){
    if(t<.63){
      foe(292,-1);actor(182+36*ease(t,.18,.61),foot,'hero',t<.22?0:t<.49?3:13);return;
    }
    const n=Math.floor((t-1.2)*24);
    const frame=n<1?0:n<3?1:n===3?2:n<7?3:n<=9?2:0;
    const key=hold23[frame],hit=n>=4&&n<=9,mask=hurt23[hit?1:0];
    const hand=(key[7]-key[4])*key[6]+(hit?-6:0);
    const draw=(name,k,x)=>{
      const [l,v,r,b,px,py,s]=k;
      art(name,l,v,r-l,b-v,x+(l-px)*s,(v-py)*s,(r-l)*s,(b-v)*s);
    };
    oval(252,foot,82,8,'#25160e88');
    c.save();c.translate(212,foot);c.scale(1.17,1.17);
    draw('hurt23',mask,hand);draw('hold23',key,0);c.restore();
    burst(260,132,t-1.37,'#a13829');
  }
  function tapeDemo(t){
    if(tape===0)gripDemo(t);
    if(tape===1){
      const x=137+138*ease(t,.55,1.48),z=72*Math.sin(pi*clamp01((t-.48)/1.14));
      foe(340,t-1.24,-1,42);
      actor(x,foot-z,'hero',t<.35||t>1.84?0:t<.5||t>1.61?15:t<1.01||t>1.46?12:11);
      if(t>1&&t<1.4)wake(x+15,162-z,109,'#236464');
      burst(333,144,t-1.24,'#235b5c');
    }
    if(tape===2){
      const x=95+207*ease(t,1.64,2.67);
      const k=t<.3||t>3.32?0:t<1.11?13:t<1.61?14:t<2.64?3:t<2.78?4:5;
      foe(356+24*ease(t,1.53,1.83),t-2.8,-1,0,t>=1.52&&t<2.06);
      actor(x,foot,k===13||k===14?'motion':'hero',k);
      if(t>=.3&&t<1.11){const q=(t-.3)/.81;oval(x+27,155,q*24,q*16,'#226873');oval(x+30,154,q*15,q*11,warm)}
      beam(t-1.11);
      burst(349,148,t-1.52,'#284651');burst(367,145,t-2.8,'#844526');
    }
  }
  function rooftops(){
    rect(0,0,500,246,tint(0,0,0,192,'#556885','#c88a79','#f8c770','#735650'));
    oval(390,73,43,43,'#e98941');oval(389,72,41,41,'#ffe9a4');
    for(let i=0;i<38;i++)rect(500*grain(i),120*grain(i+81),93*grain(i+29),1.7,'#fff0ce53');
    for(let i=0;i<2;i++){
      const v=[0,180];
      for(let x=0;x<=510;x+=6)v.push(x,92+30*i+13*Math.sin(.024*x+i)+8*grain(x+i));
      v.push(510,183);path(v,i?'#6a5353aa':'#79606366');
    }
    for(let j=0;j<6;j++){
      const x=32+j*88,y=140+12*Math.sin(j),w=38+7*grain(j);
      rect(x-30,y,64,43,'#4c4041');
      for(let k=0;k<4;k++)rect(x-25+k*15,y+6,7,10,k%2?'#98725c':'#d99d57');
      path([x-w-10,y-9,x-w,y-5,x,y-24,x+w,y-5,x+w+10,y-11,x+w-2,y+2,x-w,y+2],'#2d343d');
    }
    for(let j=0;j<3;j++){
      const x=77,y=114-j*22,w=56-j*10;
      rect(x-w*.55,y,w*1.1,22,'#54393b');
      for(let i=0;i<4;i++)rect(x-w*.45+i*w*.25,y+4,4,10,'#ffc06c');
      path([x-w-10,y-13,x-w,y-7,x,y-26,x+w,y-7,x+w+10,y-13,x+w,y+2,x-w,y+2],'#202a34');
      path([x-w,y-6,x,y-25,x+w,y-6],'#db995f',1.2);
    }
    rect(76,29,2,24,'#382a2a');
    for(let j=0;j<5;j++){
      const x=277+j*19+(calm()?0:13*play),y=47+Math.sin(j)*9,h=calm()?3:2+Math.sin(play*7+j)*2;
      path([x-7,y-h,x,y,x+6,y-h,x,y+2],'#3d3130');
    }
    rect(0,177,500,69,tint(0,177,0,238,'#746766','#423e46','#25262f'));
    for(let j=0;j<6;j++)rect(0,178+j*j*2.7,500,1.4,'#ad8c6b');
    for(let x=0;x<500;x+=41)path([x,177,x+(x-250)*.29,246],'#201c25',1.3);
    rect(0,171,500,6,'#342b30');rect(0,170,500,2,'#d7a056');
  }
  function screen(x,y,w,h){
    c.save();c.translate(x,y);c.scale(w/500,h/246);
    if(floor)pane(0,0,500,246,20);
    else path([0,5,500,0,492,241,5,246],'#281914');
    c.clip();
    rect(0,0,500,246,'#d7c096');
    if(floor&&tape===1)rooftops();
    else if(floor&&tape===0){
      art('rooms',839,474,830,462,0,0,500,246);
      rect(0,0,500,246,'#391b0a42');
    }else if(floor)art('qin',0,232,1150,561,0,0,500,246);
    else art('qin',0,0,1672,805,0,0,500,246);
    rect(0,0,500,246,tint(0,0,0,246,'#09171d5c','#fff0bc17','#45271533'));
    if(floor)tapeDemo(play);else bookDemo(play);
    if(floor)for(let y=0;y<246;y+=3)rect(0,y,500,1,'#23152012');
    else for(let j=0;j<40;j++){
      const d=j%2?1:-1,u=grain(j+7)*246,x=d===1?0:500;
      path([x,u,x+d*(19+grain(j+22)*64),u*.69+43,x,u+1.9],'#311e1899');
    }
    rect(0,0,500,44,tint(0,0,0,44,'#111613dc','#1116137d','#14161900'));
    text(18,21,paused?'暂停':slow?'慢放':'演武',16,'#fff0c8');
    if(floor){
      const v=series[tape],which=play<[.61,.48,1.09][tape]?0:play<[1.21,1,1.6][tape]?1:2;
      text(480,21,v.parts[which],17,'#fff6d5','right');
    }
    rect(17,232,466,3,'#151c1dad');rect(17,232,466*play/length(),3,'#ffe7a4');
    c.restore();
  }

  function background(money){
    art('rooms',floor?3:839,floor?474:3,830,464,0,0,960,540);
    rect(0,0,960,540,'#160d0878');
    rect(0,0,960,90,tint(0,0,0,90,'#121615f2','#120e0c65'));
    wash(27,12,298,48,'#182529ec');
    c.save();oval(54,36,26,26,'#d7ad78');
    c.beginPath();c.arc(54,36,24,0,2*pi);c.clip();
    art('keepers',floor?1094:67,floor?521:7,375,375,29,11,50,50);
    c.restore();
    text(90,37,floor?'楼上录像厅':'翻页漫画屋',31,warm,'left',face);
    stamp(280,37,floor?'二楼':'一楼',red);
    if(!floor)text(361,37,'阿梨　·　买书学招，同类招式随时可换',17,warm);
    pane(771,14,154,42,6,'#161c1bf2');
    item(9,798,35,34);
    text(904,36,money+' 钱',21,gold,'right');
    rect(0,480,960,60,'#142124f5');rect(0,481,960,1,'#b4844b');
    const keys=[['W / S',floor?'选卷':'翻书'],['F',slow?'原速':'慢放'],['空格',paused?'继续':'暂停'],['J','重演'],['Esc','回街上']];
    keys.forEach(([key,name],i)=>{
      const x=[53,249,406,597,747][i],w=[64,32,55,32,54][i];
      pane(x,497,w,27,3,'#c29c65');pane(x+1,498,w-2,25,2,'#172728');
      text(x+w/2,512,key,16,warm,'center');text(x+w+10,512,name,17,warm);
    });
  }
  function paper(x,y,w,h){
    rect(x,y,w,h,tint(x,y,x+w,y+h,'#dec390','#fff0cb','#f2dfb6','#cfa971'));
    for(let i=0;i<380;i++)rect(x+w*grain(9+i),y+h*grain(731+i),1+grain(i)*5,1,i%3?'#5126000e':'#fefbe531');
  }
  function bookcase(q){
    const v=current();
    pane(23,78,917,395,9,'#171410');
    pane(26,69,908,397,7,'#354845');
    for(let k=4;k>0;k--)rect(34,74+3*k,893,378,k%2?'#80532e':'#cfa271');
    paper(38,70,884,384);
    rect(350,70,62,384,tint(350,0,412,0,'#72422100','#6b421e37','#52301387','#fff9da65','#fff5d400'));
    rect(54,89,1,345,'#7c3b2e61');rect(57,89,1,345,'#7c3b2e40');
    text(78,105,'武  学  书  目',23,ink,'left',face);
    text(342,105,(book+1)+' / '+volumes.length,17,'#795330','right');
    rect(70,126,277,1,'#87623e');
    volumes.forEach((v,i)=>{
      const y=149+i*38,on=book===i;
      if(on)wash(66,y-17,283,34,v.hue);
      else rect(77,y+18,259,1,'#9363374a');
      const pic=typeof images==='undefined'?null:images.covers;
      if(pic){
        const w=pic.width/4,h=pic.height/4;
        art('covers',v.cover%4*w+3,Math.floor(v.cover/4)*h+3,w-6,h-6,77,y-15,23,30);
        rect(77,y-15,3,30,'#271b1694');
      }else text(88,y+1,numerals[i],16,on?gold:red,'center');
      text(117,y,v.title,20,on?warm:ink);
      text(332,y,known(v.id)?'已学':v.price+' 钱',16,on?warm:'#644025','right');
    });
    text(414,103,v.name,30,v.hue,'left',face);
    text(892,103,v.code,23,ink,'right');
    screen(407,130,495,214);
    text(416,366,v.tip,17);
    text(419,413,q.known?'已收入拳谱':q.price+' 钱',22,v.hue);
    const msg=q.message||(q.known?'已经学会':q.canEnter?'E　购书学招':'还差 '+(q.price-q.coins)+' 钱');
    wash(658,389,234,47,q.canEnter?red:'#354943');
    text(776,413,msg,21,warm,'center');
    if(turn>0){
      const u=turn/.26,w=481*Math.sin(pi*u);
      if(w>1){
        c.save();c.translate(side>0?902:407,128);c.scale(-side,1);
        path([0,5,w-1,12,w-15,219,0,219],'#20190932');
        path([0,4,w,0,w-23,194,0,218],tint(0,0,w,0,'#c7a673','#ffefcc','#fff6db','#cb9f67'));
        c.clip();
        for(let i=0;i<10;i++)rect(w*.1,24+i*17,w*.79,1,'#94522424');
        path([w-23,194,w-76,169,w,141],'#ac865976');
        c.restore();
      }
    }
    if(q.known){
      const size=calm()?1:1+.64*(1-ease(age-purchased,0,.26));
      c.save();c.translate(851,307);c.scale(size,size);stamp(0,0,'习得',red);c.restore();
    }
  }
  function video(q){
    const v=current();
    pane(26,76,571,386,16,'#110e0d');
    pane(26,68,567,381,12,tint(0,68,0,449,'#d19e61','#552c1d','#a15e39','#603520'));
    pane(36,78,547,280,15,'#2d2420');pane(42,83,535,268,22,'#0e1819');
    screen(48,90,523,254);
    pane(40,366,537,70,4,'#1b2425');
    text(57,387,v.title,21,gold);
    text(57,415,v.goal,17,warm);
    for(let j=0;j<20;j++)rect(477+j*4,380,2,41,'#080e10');
    oval(564,388,3.8,3.8,paused?'#ff8b65':'#96dba7');
    wash(349,16,307,40,'#8e2719');
    text(503,36,'Q　看敌招拆解三卷',20,warm,'center');
    pane(610,67,326,400,9,'#1f1712');
    paper(616,70,314,391);
    text(635,95,'经典录像',24,ink,'left',face);
    text(911,95,'学成才付钱',14,'#754a2d','right');
    series.forEach((v,i)=>{
      const y=150+i*69,chosen=tape===i;
      if(chosen)wash(630,y-31,284,62,'#1b4142');
      item(11,666+(chosen?turn*38:0),y,68,chosen?-.08+turn*.42:.05);
      text(704,y-10,v.title,18,chosen?warm:ink);
      text(704,y+13,v.name,15,chosen?gold:'#65432c');
      const p=quote(i);
      text(899,y+12,known(v.id)?'已会':p?p+'钱':'首免',14,chosen?warm:red,'right');
    });
    rect(634,328,277,1,'#975a31');
    text(773,350,q.locked?'可先看片，晒衣巷首胜后开练':q.known?'已学会，重练免费':q.price?'学会这卷才付 '+q.price+' 钱':'首次学成免费',16,ink,'center');
    wash(638,371,272,46,q.canEnter?red:'#4e4c40');
    text(774,394,q.message||(q.locked?'过第一阵后开练':q.canEnter?'E　进入陪练':'还差 '+(q.price-q.coins)+' 钱'),22,warm,'center');
    text(774,438,series.some(v=>known(v.id))?'已学的录像可以免费重练':'任选一卷免费学，之后每卷 10 钱',15,'#6c422c','center');
  }
  function draw(dt=0){
    if(!Number.isFinite(dt)||dt<0)dt=0;
    age+=dt;turn=Math.max(0,turn-dt);
    const q=status();
    if(!paused){
      const prev=play;play=(play+dt*(slow?1/3:1))%length();
      const crosses=at=>prev<at&&play>=at;
      if(floor&&crosses([.63,.48,1.11][tape]))sound(['cloth','step','swing'][tape],.16,1.2);
      if(floor&&tape===2&&crosses(1.52))sound('slam',.14,1.1);
      const at=floor?[1.37,1.24,2.8][tape]:[.98,.98,.98,.98,1.18,1.39][book];
      if(crosses(at))sound(floor?['jab','kick','jab'][tape]:['kick','jab','elbow','kick','slam','swing'][book],.23,1.05);
    }
    c.save();
    try{background(q.coins);if(floor)video(q);else bookcase(q)}
    finally{c.restore()}
  }
  return {open,control,draw,drawNPC,status};
})();
