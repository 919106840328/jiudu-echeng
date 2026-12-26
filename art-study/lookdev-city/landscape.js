'use strict';
// All people use the same foot-plane sorting as fighters. Walkers and the
// rider deliberately use the far lane, never take damage and never take E.
const streetScene=(()=>{
  rects.stroll=streetArt.stroll;
  rects.sprint=[];
  const cuts=[0,380,735,1078,1490,1830,2172],hips=[169,531,894,1271,1634,1999];
  for(const y of [0,362]){
    hips.forEach((pivot,i)=>rects.sprint.push([cuts[i],y,cuts[i+1],y+351,pivot]));
  }
  rects.walkers=[];
  for(const [row,top,end,pivots] of [[0,2,358,[202,550,917,1283]],[1,367,703,[187,551,907,1276]],[2,719,1079,[188,552,911,1280]]]){
    for(let i=0;i<4;i++)rects.walkers.push([i*362+2,top,i*362+359,end,pivots[i]]);
  }
  const artistH=fighter,stageH=stageScenery;
  const prevHead=heroPlateH,paintFight=renderHudH,drawOne=drawDrop;
  drawDrop=function(d){
    if(d.stack&&d.rest){
      c.save();c.translate(-3,0);drawOne(d);
      if(d.stack>=4){c.translate(6,0);drawOne(d);c.translate(-3,-6)}
      else c.translate(5,-3);
      drawOne(d);c.restore();
    }else drawOne(d);
  };
  const bodyH=(sheet,i,x,y,h,sign=1,breathe=0)=>{
    const r=rects[sheet][i],k=h/(r[3]-r[1]);
    c.save();c.translate(x,y);c.scale(1,1+breathe);
    stamp(sheet,i,k,sign);c.restore();
  };
  function mark(x,y,height,col){
    c.save();c.translate(x,y);c.scale(1,.62);
    ellipse(0,0,height*.43,height*.11,col);
    ellipse(0,0,height*.24,height*.044,'#34170e66');c.restore();
  }
  function passer(h){
    const {x,y,dir,distance,kind}=h,step=Math.floor(distance/16)%4;
    const xx=proj(x,y),yy=sightY(y);
    c.save();
    c.globalAlpha=h.retreat?.7:.91;
    const sz=[91,94,95][kind];
    mark(xx,yy,sz,'#28161146');
    bodyH('walkers',kind*4+step,xx,yy,sz,dir);c.restore();
  }
  function calmNPC(h){
    if(h.person)return passer(h);
    if(h.rider)return drawCar(h);
    // Fixed cast and shopkeepers keep the same silhouette from either side.
    c.save();
    if(h.veil>0){
      c.globalAlpha*=1-.77*h.veil;
      if(!softMotion&&h.veil>.15)c.filter='blur('+Math.round(2*h.veil)+'px)';
    }
    if(h.npc===7){
      const lift=city.pet&&!softMotion?Math.max(0,1-(city.elapsed-city.petAt)/.54):0;
      const x=proj(h.x,h.y),y=sightY(h.y);
      mark(x,y,57,'#23161d80');
      bodyH('neighbors',7,x,y-17*Math.sin(Math.PI*lift),45,player.x>h.x?-1:1,.014*Math.sin(ambient*3));
    }else{
      const size=depth(h.y),face=h.x<480?-1:1;
      c.translate(proj(h.x,h.y),sightY(h.y));c.scale(size,size);
      shadow(0,0,29,7);
      if(h.npc>=8)stamp('cast',h.npc-8,.131,face,9);
      else stamp('neighbors',h.npc,.256,face,5);
    }
    c.restore();
  }
  neighbor=calmNPC;
  function woodenPost(f){
    const x=screenH(f),y=sightY(f.y),s=depth(f.y),z=f.z;
    c.save();c.translate(x,y-z);c.scale(s,s);
    const recoil=f.stun>0?f.recoil*clamp(f.stun,0,.28):0;
    c.rotate(f.knock>0?(f.recoil||1)*-.92:recoil);
    for(const d of [-1,1]){
      line(0,-23,24*d,0,'#281810',11);line(0,-23,24*d,0,'#93502a',7);
      line(0,-23,24*d,-2,'#d6934b',2);
    }
    rect(-13,-121,26,113,'#32190d');
    rect(-11,-121,22,111,gradientH(-11,0,11,0,'#703610','#d4934e','#9f541d','#653113'));
    for(let i=0;i<15;i++){
      const y=-85+i*3;
      line(-12,y,12,y-2,i%3===1?'#a4683c':'#dfac64',2);
    }
    ellipse(0,-120,12,4,'#d18b47');
    for(const [u,v] of [[-31,-78],[-28,-50],[28,-87]]){
      line(1,v-10,u,v,'#38200c',11);line(1,v-11,u,v-1,'#aa6129',8);
      line(2,v-14,u,v-4,'#efbd76',1.5);
      ellipse(u,v,3.5,4,'#583414');
    }
    rect(-13,-104,26,9,'#9f2316');rect(-12,-102,20,2,'#fa6144');
    c.save();c.translate(11,-101);c.rotate(-.15+Math.sin(ambient*3)*.2+recoil);
    poly([0,0,25,6,31,4,19,13,0,6],'#ae2114');c.restore();
    c.restore();
  }
  function running(f,i){
    const x=screenH(f),y=sightY(f.y),size=depth(f.y);
    if(!softMotion){
      const {x:dx,y:dy}=vectorA(),phase=i%3;
      // Dry brush strokes trail the feet, including on a change of lane.
      c.save();c.translate(x,y);c.scale(size,size);
      c.rotate(Math.atan2(dy*.72,dx));
      if(dx)poly([-68,-6,-37,-5,-12,-9,-40,-8],'#f9db9866');
      ellipse(-19-10*phase,-3-phase*2,9+3*phase,2,'#d6aa6266');
      ellipse(-32-11*phase,-5-phase*3,3+phase,1.4,'#ffe4b497');
      c.restore();
    }
    bodyH('sprint',i+(city.job===2?6:0),x,y,110*size,f.dir);
  }
  fighter=function(f){
    if(f===player&&streetRun.pose()>=0&&streetRun.active())return running(f,streetRun.pose());
    if(f.spar&&!f.partner)return woodenPost(f);
    if(f!==player||city.fighting||city.training||f.z>0||f.a||f.stun>0||f.toss>0||lab.grip||lab.input||
      city.elapsed-city.foughtAt<.65)return artistH(f);
    const i=(city.job===2?5:0)+(f.walking?1+Math.floor(city.step/26)%4:0);
    bodyH('stroll',i,screenH(f),sightY(f.y),124*depth(f.y),f.dir,softMotion?0:.006*Math.sin(ambient*3.6));
  };
  function steam(x,y,wide){
    c.save();c.translate(x,y);c.scale(wide,wide);
    for(let j=0;j<10;j++){
      const u=(ambient*.34+j*.1)%1,px=Math.sin(j*2.2+u*6)*10+u*10,py=-u*65,r=8+17*u;
      const grad=c.createRadialGradient(px,py,0,px,py,r);
      grad.addColorStop(0,'rgba(255,252,233,'+(.32*Math.sin(u*Math.PI))+')');grad.addColorStop(1,'#fffbea00');
      ellipse(px,py,r,r,grad);
    }
    c.restore();
  }
  let printShop=null,openedAt=-4;
  function syncShop(first=false){
    // Dialogue, maps and the street use the same version of the storefront.
    printShop??=images.alley;
    images.alley=city.won.includes('alley')?printShop:images.shutters;
    openedAt=first&&!softMotion?city.elapsed:-4;
  }
  function restored(){
    const opening=clamp((city.elapsed-openedAt)/.83,0,1);
    if(opening<1){
      c.save();c.globalAlpha=1-opening;
      c.beginPath();c.rect(0,0,335,sightY(348));c.clip();
      c.drawImage(images.shutters,0,sightY(-32),960,580);
      c.restore();
    }
    c.save();c.globalAlpha=opening;
    const y=sightY(116);
    // Cloth hanging from the print shop lintel, well behind the people.
    c.save();c.translate(113,y);c.rotate(-.02);
    rect(-40,-3,81,7,'#623518');
    for(const d of [-1,1]){
      const sway=2*Math.sin(ambient*2.1+d*.4);
      c.save();c.translate(d*18,1);c.rotate(sway*.012);
      poly([-17,0,17,0,17,57,-17,62],'#993622');
      line(-14,52,13,50,'#e2b666',2);
      typeH(0,25,d<0?'印':'铺',22,'#ffecbd','center',faceFont);
      c.restore();
    }
    c.restore();
    if(!softMotion){
      for(let i=0;i<17;i++){
        const u=(ambient*.31+i/17)%1;
        const x=87+randomH(i+12)*121+u*11,y=sightY(261-u*101);
        ellipse(x,y,.8+randomH(i+31),.86,'rgba(255,230,138,'+Math.sin(u*Math.PI)*.62+')');
      }
    }
    for(const x of [80,156]){
      const p=c.createRadialGradient(x,y+91,0,x,y+91,94);
      p.addColorStop(0,'#ffb44d59');p.addColorStop(1,'#ffd57600');ellipse(x,y+91,94,94,p);
    }
    c.restore();
  }
  // Small objects belong to the place itself. Use architectural anchors
  // and the same camera as the background, no labels in world space.
  function ledgers(){
    c.save();c.translate(337,sightY(265));c.rotate(-.045);
    poly([-22,-1,12,-4,24,5,-8,10],'#371703a8');
    poly([-21,-3,11,-7,21,3,-10,7],'#443926');
    poly([-20,-6,10,-9,19,0,-10,4],'#d5af6e');
    poly([-17,-6,-5,-7,2,2,-9,3],'#f8e0af');
    poly([-3,-7,9,-8,17,-1,4,2],'#efd5a0');
    for(let i=0;i<3;i++)line(-15+i*2,-5+i*2,-7+i*2,-6+i*2,'#63482c',.72);
    for(let i=0;i<db.hung;i++)ellipse(2+3.6*i,-5+.76*i,1.47,1.06,'#b33925');
    c.restore();
    for(let i=0;i<db.hung;i++){
      const x=277+i*26,y=sightY(263+i%2*3);
      ellipse(x,y,13,2.3,'#481d0d77');
      poly([x-12,y-9,x+12,y-9,x+6,y,x-6,y],'#e5cba9');
      line(x-9,y-6,x+9,y-6,'#495675',1.2);
      ellipse(x,y-9,12,3,'#ffe9be');ellipse(x,y-9,10,2,'#744532');
      line(x+3,y-9,x+14,y-18,'#4c260c',1.5);
      if(!softMotion)steam(x,y-9,.48);
    }
  }
  function bamboo(){
    // Poles lean against the loading door, on the same side as the lesson.
    c.save();c.translate(126,sightY(280));
    ellipse(0,0,25,4,'#16212268');
    for(let n=0;n<4;n++){
      c.save();c.translate(7*n-9,0);c.rotate(-.28+n*.06);
      const length=91+n%3*8;
      rect(-3,-length,6,length,'#372313');rect(-2,-length+1,4,length-1,'#b88132');
      rect(-1.8,-length+1,1.4,length-2,'#ecc67d');
      for(let j=13;j<length;j+=18){
        rect(-3,-j,6,2,'#653d16');rect(-3,-j-1,6,1,'#e4b368');
      }
      c.restore();
    }
    line(-23,-49,11,-50,'#5d1f10',8);line(-23,-50,10,-51,'#cc4527',5);
    c.save();c.translate(8,-50);c.rotate(.17+.12*Math.sin(ambient*2));
    poly([-4,0,3,1,13,21,6,18,4,22],'#94211c');c.restore();c.restore();
  }
  function lantern(){
    const lit=flag('patched');
    c.save();c.translate(202,sightY(106));c.rotate(.035*Math.sin(ambient*1.7));
    line(0,0,0,37,'#42220c',2.4);line(1,1,1,37,'#e4a765',.85);
    if(lit){
      const f=c.createRadialGradient(0,55,5,0,55,78);
      f.addColorStop(0,'#ffe49dcb');f.addColorStop(.43,'#ff7e294f');f.addColorStop(1,'#ff671300');
      ellipse(0,55,78,78,f);
    }
    const ink=lit?'#a8260e':'#473441';
    ellipse(0,55,20,25,'#521a19');
    const paint=lit?gradientH(-18,0,18,0,'#b02d11','#ff9230','#ffd266','#ef6319','#a21e12'):
      gradientH(-18,0,18,0,'#4a3131','#724243','#9b6452','#775244','#643035');
    ellipse(0,55,18.7,23,paint);
    for(const w of [6,13,17])ellipse(0,55,w,22,ink+'88',false,.87);
    if(!lit)poly([-15,43,-9,46,-4,43,3,48,1,53,-12,57,-16,54],'#2c232d');
    for(const y of [28,76]){rect(-11,y,22,6,'#652915');rect(-9,y+2,18,2,'#d79c40')}
    line(0,81,0,91,'#f6aa21',1.4);ellipse(0,91,3,4,'#dca035');
    poly([-2,92,2,92,4,109,-4,109],lit?'#de401d':'#85221c');
    c.restore();
  }
  function photograph(){
    c.save();c.translate(573,sightY(334));c.scale(1,.57);
    c.rotate(-.31);rect(-20,-12,45,30,'#170f187a');
    rect(-22,-16,45,31,'#ede0ba');rect(-19,-14,39,23,'#867267');
    poly([-19,-2,-9,-12,10,-3,20,-6,20,9,-19,9],'#4e4a4e');
    for(let i=0;i<6;i++){
      const x=i*6-15,y=-2+Math.abs(i-3)*1.3;
      ellipse(x,y,2.4,2.95,'#c7ab8b');rect(x-2.6,y+3,5.2,5,'#302c2c');
    }
    rect(14,10,4,4,'#ab3725');
    c.restore();
    if(!ledger.learned(ledger.byName('sixRay')))plumeH(599,sightY(341),.66,1.3+.15*Math.sin(ambient),.96);
  }
  stageScenery=function(){
    const k=city.training?'practice':city.place;
    if(k==='alley'&&city.won.includes('alley')){
      restored();
      c.save();c.translate(521,sightY(232));c.rotate(-.039);
      rect(-17,-29,34,59,'#ead5ac');rect(-14,-26,28,53,'#943620');
      typeH(0,-12,'会',19,'#fbe6af','center',faceFont);
      typeH(0,10,'武',19,'#fbe6af','center',faceFont);c.restore();
    }
    if(k==='foodlane')lantern();
    if(k==='noodle')ledgers();
    if(k==='wharf')bamboo();
    if(k==='tower'&&!city.fighting)photograph();
    if(k==='noodle'||k==='street'||k==='soup'){
      if(k==='noodle'){steam(725,sightY(197),1.3);steam(655,sightY(201),.87)}
      if(k==='street')steam(130,sightY(233),.78);
      if(k==='soup')steam(152,sightY(205),1.1);
    }
    if(k==='comic'||k==='noodle'){
      const r=gradientH(20,0,578,470,'#ffe8a636','#ffe6b00f','#ffffff00');
      poly([0,40,0,197,521,520,820,520],r);
    }
    if(k==='video'&&!softMotion){
      const flicker=.11+.07*Math.sin(ambient*13)+.04*Math.sin(ambient*7);
      const wash=c.createRadialGradient(312,sightY(116),0,312,sightY(116),113);
      wash.addColorStop(0,'rgba(98,197,255,'+flicker+')');wash.addColorStop(1,'#44b5ef00');
      ellipse(312,sightY(116),113,113,wash);
    }
    if(k==='pier'&&!softMotion){
      const dx=clamp(740+Math.cos(ambient*.18)*58,677,809);
      for(let i=0;i<3;i++){
        const x=dx-i*25,y=80+Math.sin(ambient+i)*8+i*5,n=Math.cos(ambient*3+i)*3;
        line(x-7,y-n,x,y,'#392e2e',1.25);line(x,y,x+7,y-n,'#392e2e',1.25);
      }
    }
    if(k==='tower'&&!city.fighting){
      for(let i=0;i<7;i++)plumeH(790+Math.sin(i*.9)*42,sightY(357+Math.cos(i*.9)*11),.42,i+ambient*.12,.89);
    }
    stageH();
  };
  function walkBy(){
    const key=city.place,r=city.visits[key]||1;
    if(softMotion||scene.room!=null||key==='tower'||key==='wharf'||city.fighting)return;
    const n=city.daylight++ + r;
    let dir=n%2===1?1:-1;
    if(key==='alley'&&city.won.includes('alley'))dir=1;
    if(world[key].road&&n%3===0){
      if(city.traffic)return;
      const type=key==='street'||n%2===0?3:0;
      city.traffic={rider:true,npc:0,type,x:dir>0?-145:1105,y:335,w:type===3?87:162,
        d:dir,t:.35,service:true,speed:type===3?151:191};
      if(type===3){tone(1174,.12,'sine',.026,1215);tone(1187,.16,'sine',.018,1271,.13)}
      return;
    }
    city.passers.push({person:true,npc:0,kind:n%3,x:dir>0?-80:1040,y:335+(n%2)*13,distance:0,dir,speed:42+(n%4)*8});
  }
  function overlap(n,f){
    // A punch can cover the person in front of the attacker's feet.
    const reach=(f.a||(f===player&&lab.grip))?45:0;
    const dx=abs(n.x-f.x-(f.dir||0)*reach*.5);
    const distance=Math.hypot(Math.max(0,dx-reach*.5),(n.y-f.y)*.88);
    return clamp((119-distance)/55,0,1);
  }
  function step(dt){
    if(city.training||battleH.intro)return;
    if((city.gap-=dt)<=0){
      if(city.passers.length<2)walkBy();
      city.gap=city.place==='alley'&&city.won.includes('alley')?7.1:10.5;
    }
    for(const h of city.passers){
      if(city.fighting&&!h.retreat){h.retreat=true;h.dir=h.x<480?-1:1}
      const diff=dt*(h.retreat?168:h.speed);
      h.x+=h.dir*diff;h.distance+=diff;
    }
    city.passers=city.passers.filter(h=>h.x>-99&&h.x<1059);
    if(city.traffic){
      const r=city.traffic;r.x+=r.speed*r.d*dt;
      if(r.x< -157||r.x>1117)city.traffic=null;
    }
    doors=[];
    const combat=city.fighting||player.a||lab.grip||player.stun>0||shots.length;
    for(const n of city.nodes){
      if(n.npc==null)continue;
      let fade=0;
      if(combat){
        fade=overlap(n,player);
        for(const f of foes)if(!f.dying&&!f.gone)fade=Math.max(fade,overlap(n,f));
        for(const sh of shots)if(!sh.wait||sh.wait<=0)fade=Math.max(fade,overlap(n,sh));
      }
      const old=n.veil||0;
      n.veil=softMotion||abs(fade-old)<.005?fade:old+(fade-old)*Math.min(1,dt*(fade>old?24:10));
      doors.push(n);
    }
    doors.push(...city.passers);
    if(city.traffic)doors.push(city.traffic);
  }
  districtH=function(){
    const title=city.training?(foes[0]?.partner?'陪练搭手':'木人桩'):world[city.place].name;
    const span=title.length*12+39;
    c.save();c.translate(480,23);
    inkH(-span,-21,span*2,44,'#0f211eea');
    for(const d of [-1,1]){
      line(d*(span-24),1,d*(span+12),1,'#d8ab69',1.1);diamondH(d*(span-22),1,6,hudGold);
    }
    c.shadowBlur=3;c.shadowColor='#0e1916';
    typeH(0,1,title,24,hudPaper,'center',faceFont,false);
    c.restore();
  };
  heroPlateH=function(){
    prevHead();
    typeH(181,24,'Lv.'+db.level,11.4,hudGold,'left',digitFont);
    if(city.levelRise>0&&!city.training){
      const left=city.levelRise;
      const lift=softMotion?0:4*clamp((left-1.35)/.45,0,1)**2;
      c.save();c.translate(223,23+lift);
      c.globalAlpha=softMotion?1:Math.min(1,left/.38);
      c.shadowColor='#d69634';c.shadowBlur=3;
      poly([-6,0,0,-7,6,0,2,0,2,6,-2,6,-2,0],'#ffe198');
      c.restore();
    }
  };
  renderHudH=function(){
    if(city.layer==='talk')return;
    if(city.fighting||city.training)paintFight();
    else{
      c.save();c.setTransform(cv.width/960,0,0,cv.height/540,0,0);
      rect(0,0,960,107,gradientH(0,0,0,107,'#1117147a','#15191000'));
      heroPlateH();districtH();
      if(heldMsA()>=0||battleH.hintUntil>clock)promptH();
      c.restore();
    }
  };
  function show(){
    draw();
    if(city.layer==='world'&&!softMotion&&city.fade>0){
      c.save();c.setTransform(1,0,0,1,0,0);
      c.globalAlpha=city.fade*3.5;rect(0,0,cv.width,cv.height,'#152121');c.restore();
    }
  }
  return {step,show,syncShop};
})();
