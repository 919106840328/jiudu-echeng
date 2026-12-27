// 漫画屋二楼 · 借招录像。Only the tape deck owns this clock. No live
// actors, combat hooks, world coordinates, global timers or save writes.
const alleyReels=(()=>{
  const films=[
    {name:'燕穿堂',from:'青衣飞踢',input:'空中　向前 ＋ K',hue:'#2b726a',
      enemy:['看青衣人压肩，认准来路','青线锁定，往上或下错开','迎面硬退，容易被踢中','等他落地，再回到同一排'],
      hero:['面对目标，先按空格起跳','空中按住前方，再按 K','伸腿横飞，用脚尖截住对手','落地收腿，再接近身拳脚']},
    {name:'回风扫堂腿',from:'教头回马横扫',input:'地面　S ＋ K',hue:'#9a492a',
      enemy:['看棍尖，先让开正面直刺','别急着绕背，教头还要回身','横扫打两侧，换排避开棍锋','等第二棍扫空，再进身'],
      hero:['等两侧对手站到同一排','松开左右方向，只按 S ＋ K','压低身子，扫向前后两侧','收腿起身，留意下一拳']},
    {name:'鹤影穿身掌',from:'鹤影穿巷掠影',input:'地面　S ＋ J',hue:'#405c78',
      enemy:['看他收翅，辨认冲掌方向','长线落地就换排，近身可截','掠过身侧，别顺着掌路跑','等他扑空，转身追打'],
      hero:['与目标站在同一排','松开左右方向，只按 S ＋ J','穿身后自动转身，再按 J','第二掌要自己按 J 追打']}
  ];
  const stages=['未见','已见','已悟','学会'], learned=[0,0,0];
  const frames=180, fps=60, cuts=[0,42,78,111,frames];
  // The K stops are shared across the two tapes of a move. Pause on
  // the pose that explains the beat, not on the blank lead-in.
  const stops=[[0,65,83,114],[0,59,81,114],[0,60,80,113]];
  let selected=0, hero=false, slow=false, paused=false, frame=0, fraction=0;
  const valid=i=>Number.isInteger(i)&&i>=0&&i<films.length;
  const index=()=>selected;
  const progress=()=>native94.ledger()||learned;
  const stage=(i=selected)=>valid(i)?progress()[i]:0;
  function mark(i,n){
    if(valid(i)&&Number.isInteger(n)&&n>=0&&n<=3)progress()[i]=Math.max(stage(i),n);
    return stage(i);
  }
  function restart(){frame=fraction=0;paused=false}
  function open(i){
    if(valid(i))selected=i;
    slow=hero=false;restart();
  }
  function control(k){
    switch(k){
      case 'KeyM':case 'Escape':return 'exit';
      case 'KeyE':case 'Enter':return 'practice';
      case 'KeyW':case 'KeyS':
        selected=(selected+(k==='KeyW'?2:1))%3;
        frame=fraction=0;break;
      case 'KeyJ':hero=!hero;break;
      case 'KeyK':paused=true;fraction=0;frame=stops[selected][(beat()+1)%4];break;
      case 'KeyF':slow=!slow;break;
      case 'Space':paused=!paused;break;
      case 'KeyR':restart();break;
      case 'KeyA':case 'KeyD':
        paused=true;fraction=0;
        frame=(frame+(k==='KeyA'?frames-1:1))%frames;break;
    }
    return '';
  }
  function advance(dt){
    if(paused||!(dt>0)||!Number.isFinite(dt))return;
    fraction+=dt*(slow?fps/3:fps);
    const n=Math.floor(fraction+1e-8);
    fraction=Math.max(0,fraction-n);frame=(frame+n)%frames;
  }
  const beat=()=>frame<cuts[1]?0:frame<cuts[2]?1:frame<cuts[3]?2:3;
  const status=()=>({index:selected,hero,frame,frames,fps,paused,slow,beat:beat(),stage:stage()});

  const ink='#19272a',paper='#ffe8b5',gold='#efc77e',red='#a32d20';
  const face='"STXingkai","KaiTi","STKaiti",serif',kai='"KaiTi","STKaiti",serif';
  const mono='"Consolas",monospace', pi=Math.PI;
  const r=n=>{const x=Math.sin(199.43*n)*636.77;return x-Math.floor(x)};
  const sat=x=>Math.max(0,Math.min(1,x)), lerp=(a,b,q)=>a+(b-a)*q;
  function ease(t,a,b){const q=sat((t-a)/(b-a));return q*q*(3-2*q)}
  let g,room,back;
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function oval(x,y,rx,ry,col){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*pi);g.fillStyle=col;g.fill();
  }
  function grad(x,y,u,v,...colors){
    const fill=g.createLinearGradient(x,y,u,v);
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill;
  }
  function shape(pts,col,width=0){
    g.beginPath();g.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    if(width){g.strokeStyle=col;g.lineWidth=width;g.stroke()}
    else {g.closePath();g.fillStyle=col;g.fill()}
  }
  const line=(x,y,u,v,col,w=1)=>shape([x,y,u,v],col,w);
  function round(x,y,w,h,r,col){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
    g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);
    g.quadraticCurveTo(x,y,x+r,y);g.closePath();
    if(col){g.fillStyle=col;g.fill()}
  }
  function txt(x,y,s,size,col=paper,align='left',font=kai,bold=true){
    g.font=(bold?'bold ':'')+size+'px '+font;g.textAlign=align;g.textBaseline='middle';
    g.fillStyle=col;g.fillText(s,x,y);
  }
  function stroke(x,y,w,h,col){
    shape([x+7,y,x+w,y+1,x+w-5,y+h*.34,x+w,y+h-2,x+2,y+h,x+5,y+h*.6,x,y+h*.4],col);
    for(let i=0;i<12;i++){
      const v=y+1+r(i+3)*(h-2),b=4+r(i+7)*9;
      line(x+6,v,x-b*.45,v-.7,col,.8);line(x+w-9,v,x+w+b*.55,v-.8,col,1);
    }
  }
  function layer(w,h,paint){
    const a=document.createElement('canvas'),out=g;
    a.width=w;a.height=h;g=a.getContext('2d');
    try{paint()}finally{g=out}
    return a;
  }
  function fleck(x,y,w,h,n){
    for(let i=0;i<n;i++)box(x+w*r(i+33),y+h*r(i+19),.5+r(i+90)*1.6,.6+r(i+9),
      i%3?'#3b1a0b13':'#fff7dd24');
  }
  // Comic spines, walnut shelves and a brass-edged receiver.
  function cabinet(){
    box(0,0,960,540,grad(0,0,0,540,'#261e1b','#503221','#181a18'));
    for(let row=0;row<4;row++){
      const floor=85+row*114;
      for(let j=0;j<82;j++){
        const x=j*12,h=63+r(j+row*16)*42;
        g.save();g.translate(x,floor);g.rotate((r(j+108)-.5)*.11);
        box(0,-h,11,h,['#9d5736','#d39861','#6e7667','#6a3528','#bbb084','#464844'][j%6]);
        box(1,-h+6,9,2,'#37221a');box(2,-h+12,7,21,'#dabd83');
        for(let i=0;i<4;i++)box(3,-h+14+i*4,4-r(i+j),2,'#613426');
        box(0,-12,11,1,'#edc989');box(0,-11,11,6,'#29181394');g.restore();
      }
      box(0,floor-31,960,31,grad(0,floor-31,0,floor,'#200f0900','#1b0e0bca'));
      box(0,floor,960,18,grad(0,floor,0,floor+18,'#b27444','#623921','#251912'));
    }
    box(0,0,960,486,grad(0,0,960,350,'#0c1517d9','#150d0c74','#2d1207b5'));
    box(0,442,960,98,grad(0,442,0,510,'#a36438','#492d1f','#191914'));
    for(let j=0;j<80;j++)box(0,442+r(j+7)*45,960,.8,'#2e170e43');
    oval(344,457,343,18,'#130d0ac4');
    for(const x of [70,534])round(x,439,64,23,5,'#140f0f');
    round(17,63,623,391,16,'#120e0c');
    round(19,61,618,386,16,grad(0,61,0,450,'#f9ce87','#7a492e','#43271f','#b17140'));
    round(21,64,613,380,14,grad(21,0,635,0,'#5d3522','#955030','#5e2e1d','#a05e39'));
    for(let i=0;i<235;i++){
      const y=69+r(i)*368;
      line(27,y,629,y+r(i+1)*4,i%4?'#2707092b':'#ffd78a24',r(i+7)*2);
    }
    round(29,73,548,328,21,'#d49c65');
    round(30,74,546,325,21,grad(0,75,0,400,'#1b1615','#462e22','#171918'));
    round(36,80,534,313,28,'#060e10');
    round(584,74,41,323,7,'#261f1b');round(586,76,37,319,6,'#413933');
    for(const y of [114,167]){
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        line(604+Math.cos(a)*14,y+Math.sin(a)*14,604+Math.cos(a)*17,y+Math.sin(a)*17,'#e1ba76');
      }
      oval(604,y+2,14,14,'#171313');oval(604,y,13,13,'#c7a779');
      oval(604,y,11.5,11.5,'#24262a');line(604,y,610,y-10,'#f9e4b7',2);
    }
    for(let j=0;j<31;j++)round(591,208+j*5.6,27,3,1.3,'#151616');
    round(30,406,595,31,5,'#211d1a');round(34,409,587,24,3,'#33302b');
    for(let i=0;i<4;i++)oval(596+i*5,421,1.8,1.8,i===0?'#d85430':'#97816a');
    // Hand-bound catalogue with a slightly skewed stack below.
    shape([655,45,928,37,950,458,670,469],'#110d0b9e');
    shape([648,42,929,35,944,453,661,463],'#bb8553');
    shape([648,31,943,35,938,454,651,459],'#62422d');
    box(651,29,289,423,grad(651,35,940,255,'#d3b37a','#f7e7c7','#efd8a9','#dfbc81'));
    fleck(651,29,289,423,6200);
    for(let j=0;j<3;j++)line(654,448+j*3,936,447+j*3,'#946036');
    line(663,36,663,444,'#99603987');line(666,36,666,444,'#9960395c');
    for(let i=0;i<7;i++){
      const y=48+i*62;
      oval(662,y,3,3,'#422a1b');line(647,y-4,662,y,'#2a1810',4);line(647,y-5,662,y-1,'#dbc89b',2);
    }
    stroke(22,9,318,44,'#141c1deb');
    txt(41,32,'漫画屋',28,paper,'left',face);
    box(139,16,29,30,red);txt(153,31,'二楼',13,'#ffecbf','center');
    txt(185,31,'录像厅',32,'#fff0c8','left',face);
    for(let i=0;i<2;i++)line(287,27+i*8,334-i*14,27+i*8,'#b58953',1.3);
    // Two tapes resting on the set, a cream handwritten spine and
    // paired spool windows. The upper one follows the shelf perspective.
    g.save();g.translate(408,43);
    for(let i=0;i<2;i++){
      if(i){g.translate(16,-23);g.rotate(.017)}
      round(0,0,190,20,2,'#0e1315');box(3,2,183,2,'#766549');
      box(14,4,153,13,i?'#c3a467':'#b6c0a3');
      for(let j=0;j<4;j++)box(171+j*3,5,1,11,'#746549');
      box(18,4,24,13,i?'#353e39':'#873328');
      txt(29,11,i?'乙':'甲',10,'#fbeac2','center');
      txt(51,11,i?'巷 战 手 记':'武 馆 旧 藏',11,'#322419');
      for(const x of [142,155]){oval(x,10,5,5,'#433829');oval(x,10,2,2,'#e3cf98')}
    }
    g.restore();
    box(0,478,960,62,grad(0,478,0,540,'#192526','#0f191c'));
    box(0,478,960,1,'#c69c61');box(0,481,960,1,'#7b5736');
  }

  // A miniature painted river stage inside the CRT. Cached separately
  // so pausing or stepping back produces the very same paper fibres.
  function landscape(){
    box(0,0,524,304,grad(0,0,0,240,'#628b8b','#e2c99a','#ffe8b3','#9e9783'));
    oval(396,85,40,40,'#d25f37');oval(395,84,38,38,'#e37b49');
    for(let i=0;i<24;i++)box(365+47*r(i+8),60+i*2.7,r(i+39)*54,.9,'#fed89f60');
    for(let i=0;i<34;i++)box(r(i+77)*515,r(i+125)*125,22+r(i+32)*77,1+r(i+21)*2,'#ffecbf57');
    for(let j=0;j<3;j++){
      const pts=[-1,211];
      for(let x=0;x<=528;x+=4){
        const y=114+j*31+21*Math.sin(x*.022+j*3)+8*Math.sin(x*.051)+3*Math.sin(x*.13)+7*r(x+11*j);
        pts.push(x,y);
      }
      pts.push(530,211);shape(pts,['#718b858c','#527374b0','#36595dc4'][j]);
    }
    // Distant eaves, river haze and parapet.
    for(let j=0;j<4;j++){
      const y=153-j*15,w=35-j*5;
      box(442-w*.55,y,w*1.1,19,'#384b49');
      shape([442-w,y-5,442-9,y-12,442,y-18,451,y-12,442+w,y-5,442+w+6,y-9,
        442+w,y,442-w,y,436-w,y-9],'#223943');
      for(let i=-1;i<=1;i++)box(440+i*w*.33,y+1,3,7,'#e3bd7e');
    }
    line(442,78,442,97,'#233e42',1.8);
    box(0,154,524,65,grad(0,154,0,219,'#eedbbb00','#ecd9b1ce','#84a4a0'));
    for(let i=0;i<82;i++)box(r(i+111)*524,175+r(i+218)*43,r(i+402)*52,1,'#fbebc382');
    for(let x=-15;x<544;x+=60){
      box(x,188,11,38,'#314647');box(x,188,2,38,'#a5a07a');
      box(x-3,186,17,5,'#223b3c');oval(x+5,184,5,5,'#3a5250');
    }
    box(0,194,524,6,'#233f41');box(0,195,524,1,'#b3a885');box(0,209,524,3,'#304f4d');
    box(0,220,524,84,grad(0,220,0,295,'#b99f71','#d0b988','#655340'));
    for(const y of [220,224,234,254,287])line(0,y,524,y,'#432d2280',1.4);
    for(let x=-120;x<690;x+=89)line(x,220,x+(x-262)*.51,300,'#361c1d58');
    for(let i=0;i<19;i++)box(320+r(i)*90,221+r(i+97)*42,16+r(i+49)*54,1,'#fff0c568');
    // Pine needles are painted in little fans from the joints of the bough.
    shape([0,32,55,54,76,51,121,73,71,58,43,61,0,47],'#233437');
    for(const [x,y,a] of [[49,57,-.9],[22,52,1.1],[107,67,-.32],[70,55,.73],[28,50,-.45]]){
      const u=x+Math.cos(a)*38,v=y+Math.sin(a)*31;
      line(x,y,u,v,'#253734',2.2);
      for(let j=0;j<7;j++){
        const px=u+40*r(j+x)-20,py=v+14*r(j+y)-5;
        line(u,v,px,py,'#263f3a',1.6);
        for(let k=0;k<23;k++){
          const theta=(k/22-.5)*3.95+a*.5,len=6+14*r(j*31+k);
          shape([px,py,px+Math.sin(theta)*len,py-Math.cos(theta)*len*.8,
            px+2,py+1],k%3?'#1e3534ba':'#0f2729a1');
        }
      }
    }
    shape([43,195,131,195,119,199,57,199],'#21373d');
    line(86,194,86,149,'#2d4342',1.25);
    shape([88,151,108,188,88,190],'#f4d9a8');
    shape([83,161,70,190,84,190],'#b88d64');
    fleck(0,0,524,304,6900);
  }
  // [left,top,right,bottom,heel X,heel Y] for sheets outside rects.
  const plates={
    ironTrainer:{2:[740,38,1051,358,895,346],6:[721,409,1028,718,869,709],
      7:[1039,403,1448,716,1198,707],9:[333,784,730,1085,481,1068],
      10:[716,723,1016,1085,872,1070],11:[1034,728,1448,1085,1189,1070]},
    craneBoss:[[12,104,371,384,206,363],[422,37,826,380,638,360],
      [843,62,1361,330,1080,304],[1309,66,1753,384,1510,364]]
  };
  function pose(name,i,x,y,s,d=1,angle=0,alpha=1){
    const img=images[name];if(!img)return;
    const [l,t,b,h,pivot=(l+b)/2,foot=h]=plates[name]?.[i]||rects[name][i];
    g.save();g.translate(x,y);g.scale(s*d,s);g.rotate(angle);g.globalAlpha*=alpha;
    if(name==='craneBoss'&&i>=2){
      g.translate(-pivot,-foot);
      shape(i===2?[843,62,1361,62,1361,198,1318,252,1318,333,843,333]:
        [1373,66,1753,66,1753,384,1309,384,1309,267,1346,249,1361,199],'#00000000');
      g.clip();g.translate(pivot,foot);
    }
    if(name==='ironTrainer'&&(i===9||i===10)){
      g.translate(-pivot,-foot);
      shape(i===9?[333,784,695,784,695,894,730,894,730,1086,333,1086]:
        [716,723,1016,723,1016,1086,743,1086,743,900,716,900],'#00000000');
      g.clip();g.translate(pivot,foot);
    }
    g.drawImage(img,l,t,b-l,h-t,l-pivot,t-foot,b-l,h-t);g.restore();
  }
  function shadow(x,scale=1){
    oval(x,243,54*scale,9,'#271a1870');oval(x-3,242,35*scale,5,'#10181a9e');
  }
  function hit(x,y,t,col){
    const u=sat(t/16);
    if(u>=1||t<0)return;
    g.save();g.translate(x,y);g.globalAlpha*=1-u;
    for(let i=0;i<13;i++){
      g.rotate(2.4);const len=(18+r(i+42)*38)*(.5+u*.88);
      shape([u*15,-2,len,0,u*15,4],i%3?paper:col);
    }
    g.restore();
  }
  function slash(x,y,len,col){
    for(let j=0;j<3;j++){
      const h=y+11*j;
      shape([x-len-j*8,h+7,x-32,h-1,x,h+3,x-len*.5,h+4],j===1?'#fff5ce':col);
    }
  }
  function sweep(x,y,progress,col){
    for(let j=0;j<3;j++){
      const p=[],w=142-j*6;
      for(let i=0;i<=26;i++){
        const a=pi*(2*progress-1.42+i*.053);
        p.push(x+w*Math.cos(a),y+23*Math.sin(a)-j*3);
      }
      shape(p,j===1?'#fff1c8':col,j===2?1:4);
    }
  }
  function target(x,t,d=-1,follow=false,first=false){
    // Velocity decays into a planted stance. Never slide back through
    // the attacker at the end of the clip.
    const recoil=ease(t,0,9),later=follow?ease(t,29,39):0;
    const hurt=t>=0&&t<21||follow&&t>=29&&t<47||first&&t>=-46&&t<-29;
    const facing=follow&&t>=20?-d:d;
    x+=-d*(23*recoil-26*later);shadow(x,.72);
    pose('masks',hurt?3:0,x,244,.435,facing,hurt?-.12:0,.86);
  }
  function shadeKick(x,y){
    // The blue cloak and its folded knee share an axis with the extended
    // boot from the boxing sheet. Clip the tucked shin under the coat hem.
    if(!images.duel||!images.boxing)return;
    g.save();g.translate(x,y);g.scale(.5,.5);g.translate(-128,-285);
    g.save();
    shape([0,0,255,0,255,166,182,166,157,179,128,179,117,220,110,285,0,285],'#00000000');
    g.clip();g.drawImage(images.duel,339,635,255,285,0,0,255,285);g.restore();
    g.translate(165,156);g.rotate(.15);g.translate(-175,-143);
    shape([158,131,197,107,307,98,307,151,192,171,161,182],'#00000000');
    g.clip();g.drawImage(images.boxing,311,640,307,293,0,0,307,293);
    g.restore();
  }
  function cue(x,y,w,duration){
    const q=sat(duration);
    shape([x,y-4,x+w-12,y-3,x+w,y,x+w-12,y+4,x,y+3],'#163038ca');
    line(x,y,x+w*q,y,q>.72?'#ffcd61':'#89e9de',2.4);
  }
  function scene(t){
    const hue=films[selected].hue;
    const breath=Math.sin(t*pi/30)*1.5;
    const still=typeof softMotion!=='undefined'&&softMotion;
    for(let i=0;i<4;i++){
      const x=268+23*i+(still?0:12*Math.sin(t*pi/90)),y=58+Math.sin(i*2)*8;
      const z=still?3:2+Math.sin(t*pi/15+i)*3;
      shape([x-6,y-z,x-2,y-1,x,y,x+5,y-z-1,x+1,y+1,x,y+2],'#182f36bd');
    }
    if(selected===0){
      const u=t-73,q=hero?ease(u,2,16):ease(t,67,78);
      const x=hero?187+141*q:140+151*q;
      const z=hero?70*Math.sin(pi*ease(t,55,107)):23*Math.sin(pi*ease(t,63,97));
      target(365,t-(hero?83:78));shadow(x,1-z*.006);
      if(!hero&&t>41&&t<78)cue(144,245,237,(t-42)/35);
      if(!still&&q>0&&q<1)slash(x+29,174-z,138*q,hue);
      if(hero){
        if(t<45||t>113)pose('hero',0,x,244+breath,.47);
        else if(t<56||u>=20)pose('hero',15,x,244-z,.47);
        else if(u<3||u>=16)pose('hero',12,x,244-z,.48);
        else if(u<5)pose('hero',8,x,244-z,.48);
        else{
          if(!still)pose('hero',11,x-31,239-z,.47,1,.08,.23);
          pose('hero',11,x-4,244-z,.47,1,.08);
          slash(x+61,197-z,98,'#246f62b0');
        }
      }else if(t<44||t>106)pose('duel',8,x,243+breath,.54);
      else if(t>=76&&t<93)shadeKick(x,244-z);
      else pose('masks',9,x,244-z,.48);
      hit(359,hero?159:154,t-(hero?83:78),hue);
    }else if(selected===1){
      const x=259,u=t-70;
      target(368,t-78,-1,false,!hero);target(150,t-(hero?83:89),1);
      shadow(x);
      if(hero){
        if(t<55||u>=31)pose('hero',0,x,244+breath,.465);
        else if(u<4||u>=22)pose('hero',15,x,246,.47);
        else if(u<7)pose('hero',8,x,244,.47);
        else pose('tech',7,x+(u>12?-5:3),245,.46,u>12?-1:1,.06);
      }else{
        const i=t<15?2:t<32?6:t<41?7:t<57?9:t<75?10:t<86?11:t<89?10:t<103?11:2;
        if(t<32)cue(256,244,138,t/32);
        if(t>=41&&t<78)cue(126,245,264,(t-41)/37);
        pose('ironTrainer',i,x,245,.43,t>=86&&t<103?-1:1);
        if(t>=32&&t<41)slash(x+110,165,94,'#733916');
        hit(361,167,t-32,hue);
      }
      if(t>=75&&t<(hero?94:104))sweep(x,hero?228:151,ease(t,75,hero?94:104),hue);
      hit(358,hero?225:149,t-78,hue);
      hit(162,hero?226:149,t-(hero?83:89),hue);
    }else{
      const u=t-71,dash=hero?ease(u,4,17):ease(t,71,91);
      const x=hero?157+206*dash:103+284*dash,contact=hero?79:78;
      target(264,t-contact,-1,hero);shadow(x);
      if(!hero&&t>=34&&t<72)cue(104,245,320,(t-34)/38);
      if(t>=72&&t<94&&!still)slash(x+39,176,49+140*dash,hue);
      if(hero){
        if(u<0)pose('hero',t<48?0:4,x,244+breath,.47);
        else if(u<7)pose('hero',u<4?4:6,x-4,247,.47,1,-.09);
        else if(u<18){
          if(!still)pose('motion',14,x-40,243,.46,1,.06,.22);
          pose('motion',14,x,244,.46,1,.06);
          slash(x+66,174,70,'#23728eac');
        }else if(t<104)pose('hero',4,x,244,.47,-1);
        else if(t<125)pose('hero',13,x,244,.48,-1);
        else pose('hero',0,x,244+breath,.47,-1);
        hit(288,175,t-108,hue);
      }else pose('craneBoss',t<50||t>=122?0:t<71?1:t<92?2:3,x,244-(t>=71&&t<92?16:0),.46,t<122?1:-1);
      hit(256,165,t-contact,hue);
    }
    // A faint tracking band at the cut. The last frame stays readable.
    if(t>161&&!still){
      const v=304*ease(t,161,179);
      box(0,v,524,7,'#ede7c92d');box(0,v+9,524,1,'#ede7c953');
    }
  }

  // The key strip belongs to the illustration, never to the input queue.
  // Use the example's facing direction. The final J is a separate press.
  function example(t){
    const names=selected===0?['空格','D','K']:selected===1?['S','K']:['S','J','J'];
    const active=selected===0?(t<65?[0]:[1,2]):selected===1?[0,1]:t<99?[0,1]:[2];
    let x=18;
    for(let i=0;i<names.length;i++){
      if(i===1&&selected===0||i===2&&selected===2){
        shape([x+1,51,x+12,51,x+8,47,x+16,52,x+8,57,x+12,53,x+1,53],'#fff4cd');x+=20;
      }
      const on=active.includes(i),w=names[i]==='空格'?45:27;
      round(x,40,w,24,4,'#102326');round(x+1,41,w-2,22,3,on?'#ffe2a0':'#354c4a');
      txt(x+w/2,53,names[i],15,on?'#182827':'#f6e2b9','center');x+=w+3;
    }
  }
  function monitor(){
    const film=films[selected],b=beat();
    g.save();g.translate(41,85);round(0,0,524,303,26);g.clip();
    g.drawImage(back,0,0);
    scene(frame);
    for(let i=0;i<302;i+=3)box(0,i,524,1,'#130d0a10');
    box(0,0,524,46,grad(0,0,0,46,'#081719e0','#08171900'));
    box(0,253,524,51,grad(0,253,0,279,'#0d191b00','#0d191bfa'));
    oval(22,20,4,4,hero?'#97ecd3':'#ffb373');
    txt(35,21,(hero?'沈砚演示　':'对手示范　')+(hero?film.name:film.from),17,'#fff6df');
    if(hero)example(frame);
    txt(505,20,(paused?'暂停':slow?'慢放':'原速')+'　'+String(frame+1).padStart(3,'0')+' / '+frames,15,paper,'right');
    stroke(14,268,67,26,film.hue);
    txt(48,281,['起势','蓄势','出招','收势'][b],16,'#fff0c8','center');
    txt(94,281,(hero?film.hero:film.enemy)[b],18,'#fff3d4');
    g.restore();
    // Four tick marks at the exact in-points of the four teaching beats.
    const u=frame/(frames-1);
    if(paused){box(50,415,4,12,gold);box(57,415,4,12,gold)}
    else shape([49,414,61,421,49,428],'#96d9ae');
    box(77,419,405,4,'#121918');box(77,419,u*405,4,'#efca89');
    for(let i=0;i<4;i++)box(77+405*cuts[i]/frames,416,2,10,'#b68d5b');
    oval(77+405*u,421,4,5,'#fff4c9');
    txt(538,421,slow?'1/3 ×':'1 ×',15,gold,'center',mono);
    oval(604,88,3.8,3.8,paused?'#ffbf6a':'#e04e2a');
  }
  function portrait(i,x,y){
    const sheet=['masks','ironTrainer','craneBoss'][i],pic=images[sheet];
    const clip=[[93,649,133],[78,3,155],[176,116,169]][i];
    oval(x,y,24,24,'#593d28');oval(x,y,22.7,22.7,'#caa571');
    if(!pic)return;
    g.save();g.beginPath();g.arc(x,y,22,0,pi*2);g.clip();
    const [u,v,w]=clip;g.drawImage(pic,u,v,w,w,x-22,y-22,44,44);g.restore();
  }
  function catalogue(){
    txt(682,61,'拆招录',26,ink,'left',face);
    txt(917,62,'W / S  换卷',15,'#653a25','right');
    line(679,82,920,82,'#a37b4c');line(679,85,920,85,'#a37b4c');
    for(let i=0;i<3;i++){
      const y=122+i*65,on=selected===i,s=stage(i),f=films[i];
      if(on)stroke(675,y-29,247,58,'#183436');
      else line(682,y+31,914,y+31,'#78522d4d');
      portrait(i,704,y);
      txt(736,y-9,f.name,19,on?'#fff2cb':ink);
      txt(736,y+13,f.from,14,on?'#e7c994':'#745139');
      const badge=on?'#f0d4a0':s>=2?red:'#72492e';
      g.strokeStyle=badge;g.lineWidth=1;g.strokeRect(868,y-12,44,24);
      txt(890,y,stages[s],14,badge,'center');
    }
    const s=stage();
    txt(680,309,'出招',16,red);
    txt(918,309,films[selected].input,19,ink,'right');
    txt(680,342,['陪练中先躲招，再用新招打中。','躲开或截断后，用新招打中。','已经领悟，用新招命中一次。','已经学会，可以找原对手再练。'][s],15,'#593822');
    stroke(678,368,243,50,red);
    txt(800,393,typeof journey93!=='undefined'&&journey93.active&&!journey93.canCopy(selected)?'先赴巷战 · 第'+['一','二','三'][selected]+'阵':'E　进入试招',22,'#fff2cc','center');
    txt(799,433,'刷新页面后，学习进度清空',14,'#754525','center');
  }
  function controls(){
    const keys=[['J',hero?'看对手':'看沈砚'],['K','跳段'],['F',slow?'原速':'慢放'],['空格',paused?'继续':'暂停'],
      ['A / D','前后逐帧'],['R','重播'],['M','返回']];
    keys.forEach(([key,name],i)=>{
      const x=[33,178,291,402,536,716,835][i],w=[29,29,29,53,64,29,29][i];
      round(x,498,w,26,4,'#c29c65');round(x+1,499,w-2,24,3,'#213231');
      txt(x+w/2,512,key,16,paper,'center');txt(x+w+10,512,name,17,'#f8eaca');
    });
  }
  function draw(dt=0){
    advance(dt);
    g=c;g.save();
    try{
      room??=layer(960,540,cabinet);
      back??=layer(524,304,landscape);
      g.drawImage(room,0,0);monitor();catalogue();controls();
    }finally{g.restore();g=null}
  }
  return {open,control,draw,index,stage,mark,status};
})();
