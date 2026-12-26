'use strict';
const streetArt=(()=>{
  const g=$('streetView').getContext('2d',{alpha:false});
  const W=1600,H=900, {sin,cos,PI}=Math, gold='#ffdf99';
  const serif='"KaiTi","STKaiti","Kaiti SC",serif', brush='"STXingkai","Xingkai SC",'+serif;
  const cut=v=>Math.min(1,Math.max(0,v)), ease=x=>1-(1-cut(x))**3;
  function shade(x,y,u,v,...stops){
    const l=g.createLinearGradient(x,y,u,v);
    stops.forEach((col,i)=>l.addColorStop(i/(stops.length-1),col));
    g.fillStyle=l;g.fillRect(0,0,W,H);
  }
  function glyph(t,x,y,r,col=gold,font=serif,pos='center'){
    g.font='bold '+r+'px '+font;g.textAlign=pos;g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y);
  }
  function oval(x,y,w,h,fill){
    g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fillStyle=fill;g.fill();
  }
  function stroke(x,y,w,h,col){
    g.save();g.translate(x,y);g.scale(w/100,h/40);g.fillStyle=col;
    g.beginPath();g.moveTo(3,4);g.lineTo(73,1);g.lineTo(96,2);
    for(let i=0;i<27;i++)g.lineTo(100-randomH(i*3)*7,2+i*1.34);
    g.lineTo(82,38);g.lineTo(5,39);
    for(let i=0;i<21;i++)g.lineTo(randomH(i+25)*6,38-i*1.7);
    g.closePath();g.fill();
    for(let i=0;i<9;i++)g.fillRect(randomH(i)*5,randomH(15+i)*40,92+randomH(i)*5,.26);
    g.restore();
  }
  function steam(x,y,t,scale){
    g.save();g.translate(x,y);g.scale(scale,scale);
    for(let i=0;i<10;i++){
      const k=(t*.43+i*.1)%1;
      const dx=sin(i*2.56)*19+sin(k*9+i)*13+k*12;
      const r=14+30*k,dy=-k*100;
      const b=g.createRadialGradient(dx,dy,0,dx,dy,r);
      b.addColorStop(0,'rgba(255,247,235,'+(.35*sin(k*PI))+')');b.addColorStop(1,'#fff6ed00');
      oval(dx,dy,r,r,b);
    }
    g.restore();
  }
  function backdrop(p,t,zoom=1){
    let left=p==='street'?W*(zoom-1):p==='pier'?W*.58*(zoom-1):W*.65*(zoom-1);
    g.save();g.translate(-left,-H*.45*(zoom-1));g.scale(zoom,zoom);
    if(world[p]?.room!=null){
      const im=images.rooms,i=world[p].room;
      g.drawImage(im,1+(i%2)*im.width/2,1+(i>>1)*im.height/2,im.width/2-2,im.height/2-2,0,0,W,H);
      if(p==='noodle'){steam(1224,336,t,1.1);steam(1086,302,t+.7,.78)}
      if(p==='soup')steam(242,323,t,1);
    }else{
      g.drawImage(images[p],0,0,W,H);
      if(p==='street')steam(201,399,t,.9);
      if(p==='pier')for(let i=0;i<42;i++){
        const x=1020+sin(i*2.3)*117,y=344+randomH(70+i)*105;
        oval(x,y,2+randomH(i)*15,.95,'rgba(255,239,164,'+(.34+.31*sin(i*6+t*3))+')');
      }
    }
    g.restore();
  }
  function air(t,p){
    if(softMotion)return;
    if(p==='street')for(let i=0;i<10;i++){
      let u=(t*(.065+.018*randomH(i))+randomH(i+2))%1;
      const y=u*835-55,x=-60+randomH(i+7)*1160+u*270+43*sin(i+u*18);
      g.save();g.globalAlpha=.8*(1-cut((u-.8)*5));g.translate(x,y);g.rotate(3*u+sin(i+t*2));
      g.scale(.9+.7*randomH(i),cos(t*3+i));g.beginPath();g.moveTo(-8,0);
      g.quadraticCurveTo(-3,-7,9,1);g.quadraticCurveTo(0,5,-8,0);
      g.fillStyle=i%2?'#ffb232':'#d67721';g.fill();g.restore();
    }
    for(let i=0;i<27;i++){
      const x=(randomH(i+125)*W+t*13)%W,y=randomH(i+33)*700+sin(t*1.2+i)*23;
      oval(x,y,1+i%3*.64,1.2,'rgba(255,236,150,'+(.37+.34*cos(t*2+i))+')');
    }
  }
  // Each frame is anchored under the belt, not at the bag or trailing headband.
  const walkCells=[
    [36,20,320,439,175],[372,20,662,439,518],[706,20,967,439,846],
    [1031,25,1330,439,1188],[1386,25,1655,439,1520]
  ];
  const stroll=walkCells.concat(walkCells.map(([x,y,u,v,p])=>[x,y+472,u,v+475,p]));
  function sprite(key,id,x,y,h,dir=1,breath=0){
    const [a,b,u,v,p=(a+u)/2]=(key==='stroll'?stroll:rects[key])[id],z=h/(v-b);
    oval(x,y-1,h*.31,h*.066,'#1f130e4d');oval(x,y-2,h*.22,h*.038,'#130b0a70');
    g.save();g.translate(x,y);g.scale(dir*z,z*(1+breath));
    g.drawImage(images[key],a,b,u-a,v-b,a-p,b-v,u-a,v-b);
    g.restore();
  }
  function figure(id,x,y,t,dir=1,big=1){
    const [sheet,num,len]=streetBook.people?.[id]||{yu:['neighbors',2,194],qi:['cast',3,210],zhou:['neighbors',0,206],cat:['neighbors',7,84]}[id];
    sprite(sheet,num,x,y,len*big,dir,softMotion?0:.006*sin(t*3.4+x));
  }
  function hero(s,x,y,t,big=1){
    const step=s.walk?s.distance/43:0;
    const h=(209+(y-664)*.193)*big;
    const hop=softMotion?0:sin(PI*step)**2;
    const base=s.job===2?5:0;
    sprite('stroll',base+(step?1+Math.floor(step)%4:0),x,y,h,s.dir,step?.016*hop:.008*sin(t*3.6));
  }
  function people(s,t){
    const group=s.nodes.filter(n=>n.person).map(n=>({y:n.y,draw(){
      const toward=n.x<s.x-12?-1:1;
      figure(n.id,n.x,n.y,t,toward);
    }}));
    group.push({y:s.y,draw:()=>hero(s,s.x,s.y,t)});
    group.sort((a,b)=>a.y-b.y).forEach(p=>p.draw());
  }
  function heading(s){
    shade(0,0,0,166,'#100f0ca8','#1a1b1500');
    const title=streetBook.places[s.place],w=title.length*46+115;
    stroke(800-w/2,7,w,79,'#101f1de0');
    glyph(title,800,49,43,'#fff0c8',brush);
    for(const d of [-1,1]){
      glyph('◆',800+d*(w/2-35),50,14,'#e1b36c');
      g.fillStyle='#d9b875';g.fillRect(800+d*(w/2-21),50,d*34,1.8);
    }
    g.drawImage(cv,0,0,620,158,0,0,519,132);
  }
  function preparePlate(){
    // Cache the approved HUD directly on the parked arena canvas.
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
    c.setTransform(cv.width/960,0,0,cv.height/540,0,0);heroPlateH();c.restore();
  }
  function portrait(line,p,t,still,side){
    const [,,sheet,offset,expressions]=streetBook.cast[line.who];
    const idx=expressions?expressions[line.face]??offset:offset+line.face%3;
    const right=side?side==='right':line.who!=='shen',w=still?463:688+(softMotion?0:7*sin(t*1.4)),h=w*505/510;
    const x=(right?W-w+4:-8)+(still?0:(right?1:-1)*95*(1-p));
    shade(right?810:790,0,right?1600:0,0,'#191a1800','#30190e48','#191413bb');
    g.save();g.globalAlpha=p;
    const glow=g.createRadialGradient(x+w*.48,372,20,x+w*.48,372,w*.61);
    glow.addColorStop(0,'#ffde90af');glow.addColorStop(1,'#f7a74400');
    g.fillStyle=glow;g.fillRect(0,0,W,H);
    if(right!==(line.who!=='shen')){g.translate(2*x+w,0);g.scale(-1,1)}
    g.drawImage(images[line.face>=3?'moments':sheet],idx%3*512+1,idx>=3?512:0,510,505,x,710-h,w,h);
    g.restore();
  }
  function speech(s,t){
    const line=s.line, [name,color]=streetBook.cast[line.who],p=softMotion?1:ease(s.closeup/.29);
    const place=s.fromFight?'street':s.place;
    // In the continuous street study the actors already exist in the scene.
    // Keep the camera and both feet on the exact conversational frame.
    if(s.streetFrame)g.drawImage(s.streetFrame,0,0,W,H);
    else{
      backdrop(place,t,1.34-(softMotion?0:.09*(1-p)));
      if(line.who!=='shen'){
        sprite('stroll',s.job===2?5:0,715,653,253);
      }else if(s.partner&&s.partner!=='book'){
        if(s.partner==='cat'||streetBook.cast[s.partner])figure(s.partner,1030,644,t,1,1.26);
      }
      air(t,place);
    }
    shade(0,0,0,690,'#0b1d1e48','#131e1940','#1016189b');
    portrait(line,p,t,!!s.streetFrame,s.portraitSide);
    if(line.sound==='ferry'&&(softMotion||s.elapsed>.16)){
      stroke(86,96,361,57,'#112725cc');
      glyph('远处传来一声船笛',266,125,29,'#f5e4c4');
    }
    g.save();
    g.translate(0,softMotion||s.streetFrame?0:42*(1-ease(s.closeup/.21)));
    g.fillStyle='#112725eb';g.fillRect(0,678,W,245);
    for(let i=0;i<300;i++){
      const u=randomH(i+10)*8;
      g.fillStyle='#112725af';g.fillRect(i*5.4,678-u,6,u);
    }
    g.fillStyle='#f1c97e';g.fillRect(0,677,W,2);g.fillStyle='#e3c89c5e';g.fillRect(0,686,W,1);
    g.fillRect(36,878,1528,1);stroke(46,627,259,82,color);
    g.strokeStyle='#f8df9882';g.lineWidth=1.5;g.strokeRect(71,639,202,57);
    glyph(name,172,670,44,'#fff0c8',brush);
    glyph('◆',310,665,17);g.fillStyle='#ffdf99';g.fillRect(324,664,78,1.6);
    g.shadowColor='#111';g.shadowBlur=4;let x=92,y=line.text.includes('\n')?752:781;
    for(const ch of line.text.slice(0,s.shown)){
      if(ch==='\n'){x=92;y+=61;continue}
      glyph(ch,x,y,41,'#fff0cf',serif,'left');x+=43;
    }
    g.restore();
  }
  function paint(s){
    if(s.mode==='battle')return;
    const t=softMotion?0:s.now;
    if(s.line){speech(s,t);return}
    backdrop(s.place,t);
    people(s,t);air(t,s.place);heading(s);
    if(!softMotion&&s.fade>0){
      g.fillStyle='rgba(20,27,23,'+cut(s.fade/.29)+')';g.fillRect(0,0,W,H);
    }
  }
  function vignette(item){
    const pen=$('vignette').getContext('2d'),w=840,h=254;
    pen.clearRect(0,0,w,h);pen.save();
    if(item.food!==undefined){
      const [x,y,r,b]=rects.items[item.food];
      pen.drawImage(images.items,x,y,r-x,b-y,282,-12,276,276);
    }else{
      const scene=item.pic;
      if(scene==='noodle')pen.drawImage(images.rooms,0,70,833,252,0,0,w,h);
      else{
        const img=images[scene];pen.drawImage(img,0,img.height*.17,img.width,img.width*h/w,0,0,w,h);
      }
      if(item.person){
        const [,,sheet,i]=streetBook.cast[item.person];
        pen.drawImage(images[sheet],i%3*512+1,i>=3?512:0,510,505,445,5,334,331);
      }
      pen.globalCompositeOperation='destination-in';
      const ramp=pen.createLinearGradient(0,0,w,0);
      ramp.addColorStop(0,'#0000');ramp.addColorStop(.17,'#000');ramp.addColorStop(.88,'#000');ramp.addColorStop(1,'#0000');
      pen.fillStyle=ramp;pen.fillRect(0,0,w,h);
    }
    pen.restore();
  }
  return {paint,preparePlate,vignette,stroll};
})();
