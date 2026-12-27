// 市井三遇 · 锅沿、被角、断弦。Only the journey director grants a move.
const citySecrets=(()=>{
  const book=[
    ['twin','过早街','锅里翻江','面馆师傅','过江双飞腿','一脚追上，第二脚把人踢出去。'],
    ['blink','晒衣巷','被底穿风','晾衣婆婆','穿巷步','脚步跟上风，迎面也能穿身而过。'],
    ['chord','古琴台','断弦知音','老琴师','知音破阵曲','隔空三震，接连把远处的对手掀起来。']
  ];
  const gates=[335,534,733], pegs=[274,482,690], notes=['KeyA','KeyW','KeyD'];
  const cap=(u,a=0,b=1)=>Math.max(a,Math.min(b,u)), pi=Math.PI;
  const smooth=u=>cap(u)**2*(3-2*cap(u));
  const held=new Set();
  let s,serial=0;
  const quiet=()=>typeof softMotion!=='undefined'&&softMotion;
  const fx=(key,a=.25,b=1)=>{if(typeof cue23==='function')cue23(key,a,b)};
  const guide=()=>typeof journey93!=='undefined'?journey93:null;
  function open(i){
    const who=book[i]?Number(i):0,id=book[who][0];
    held.clear();
    const order=[[2,0,1],[1,2,0],[0,2,1],[1,0,2]];
    s={i:who,id,t:0,phase:'ready',n:0,again:!!guide()?.known(id),newMove:false,
      age:0,miss:0,flash:0,stamp:-3,pulse:-1,beat:0,sequence:order[who===2?serial++%4:0],
      x:162,y:374,d:1,walk:0,move:false,dash:null,stall:false};
  }
  function status(){
    if(!s)return null;
    return {i:s.i,id:s.id,phase:s.phase,time:s.t,age:s.age,steps:s.n,again:s.again,
      learned:s.newMove,misses:s.miss,catchable:canToss(),x:s.x,y:s.y,
      blocked:s.stall,gate:s.i===1?gates[s.n]:undefined,gap:s.i===1&&s.n<3?(s.n%2?'S':'W'):undefined,
      ringing:s.pulse>=0&&s.t-s.stamp<.58?notes[s.pulse].slice(3):''};
  }
  function phase(name){s.phase=name;s.age=0}
  function done(){
    if(s.phase==='done')return;
    phase('done');held.clear();
    const director=guide();
    if(director&&!director.known(s.id))s.newMove=!!director.learn(s.id,'街头奇遇',0);
    fx('cloth',.38,1.08);fx('wood',.25,1.48);
  }
  // Release and catch twice. Each toss has a full ballistic arc and a
  // short soft landing. Missing retries only that catch, without a clock.
  const hang=()=>s.n?1.32:1.04;
  const canToss=()=>s.phase==='toss'&&s.age>=hang()-.22&&s.age<=hang()+.21;
  function toss(){
    if(canToss()){
      s.n++;s.stamp=s.t;s.flash=0;
      fx('wood',.36,1.16+.2*s.n);fx('swing',.22,.96);
      if(s.n===2)done();else phase('toss');
    }else if(s.phase==='ready'){
      phase('toss');s.stamp=s.t;fx('swing',.31,.91);
    }else if(s.age>.18){
      s.flash=.38;fx('wood',.1,.69);
    }
  }
  // Free movement in depth. A clear path through the raised sheet carries
  // him just beyond that sheet. The next one must be approached on foot.
  const gap=()=>s.n%2?s.y>=349:s.y<=301;
  function stroll(dt){
    if(s.dash){
      const q=cap((s.t-s.stamp)/.34);
      s.x=s.dash.from+133*(1-(1-q)**2);
      s.y=s.dash.row+(s.n%2?373-s.dash.row:274-s.dash.row)*smooth(q);
      if(q===1){
        s.dash=null;s.n++;s.move=false;fx('step',.23,.93);
        if(s.n===3)done();
      }
      return;
    }
    const u=Number(held.has('KeyD'))-Number(held.has('KeyA'));
    const v=Number(held.has('KeyS'))-Number(held.has('KeyW'));
    const gx=gates[s.n]-66,x=s.x,y=s.y;
    s.x=cap(s.x+u*218*dt,s.n?gates[s.n-1]+58:117,gx);
    s.y=cap(s.y+v*174*dt,274,381);
    if(u)s.d=u;
    s.move=x!==s.x||s.y!==y;
    if(s.move)s.walk+=dt;
    const edge=s.x>=gx&&u>0;
    if(edge&&gap()){
      s.dash={from:s.x,row:s.y};s.stamp=s.t;
      fx('cloth',.37,1+.12*s.n);fx('swing',.19,1.19);
    }else if(edge&&!s.stall)fx('cloth',.24,.71);
    s.stall=s.x>=gx&&!gap();
  }
  // Show the actual struck places one at a time. No response deadline.
  function ring(i){
    s.pulse=i;s.stamp=s.t;
    fx('wood',.15,.88+i*.24);
    if(typeof pluck==='function')pluck([196,293.66,392][i]);
    else if(typeof tone==='function'){
      const hz=[196,293.66,392][i];
      tone(hz,.63,'sine',.115,hz*.995);
      tone(hz*2.013,.29,'triangle',.029,hz*2);
    }
  }
  function listen(){
    phase('listen');s.beat=s.n;s.flash=0;
    ring(s.sequence[s.beat]);
  }
  function answer(k){
    if(s.phase!=='echo')return;
    const p=notes.indexOf(k);
    if(p<0)return;
    if(p!==s.sequence[s.n]){
      s.miss++;s.flash=.74;s.pulse=-1;fx('wood',.24,.58);phase('retry');
      return;
    }
    ring(p);s.n++;
    if(s.n===3)done();
  }
  function control(k,on){
    if(!s)return;
    if(!on){held.delete(k);return}
    if(held.has(k))return;
    held.add(k);
    if(k==='Escape'){held.clear();return 'exit'}
    if(k==='KeyR'){open(s.i);held.add(k);return}
    if(s.phase==='done'){
      if(k==='KeyE'&&s.age>.32)return 'exit';
      return;
    }
    if(s.i===0&&k==='KeyE')toss();
    if(s.i===1&&s.phase==='ready'&&['KeyA','KeyD','KeyS','KeyW'].includes(k))phase('walk');
    if(s.i===2){
      if(k==='KeyE'&&s.phase!=='listen')listen();
      else answer(k);
    }
  }
  function tick(dt){
    s.age+=dt;s.t+=dt;s.flash=Math.max(0,s.flash-dt);
    if(s.phase==='done')return;
    if(s.phase==='toss'){
      if(s.age>=hang()-.22&&s.age-dt<hang()-.22)fx('cloth',.22,.83);
      if(s.age>hang()+.21){
        s.miss++;phase('ready');s.flash=0;fx('wood',.28,.65);
      }
    }else if(s.phase==='walk')stroll(dt);
    else if(s.phase==='listen'&&s.age>=.83){
      if(++s.beat<3){ring(s.sequence[s.beat]);s.age-=.83}
      else{phase('echo');s.pulse=-1}
    }else if(s.phase==='retry'&&s.age>=.74)listen();
  }
  const ink='#15282a',ivory='#ffedbf',red='#a73322',gold='#ffd97c',mint='#99f7e0';
  const face='"STXingkai","Xingkai SC","KaiTi","STKaiti",serif';
  const kai='"KaiTi","STKaiti","Microsoft YaHei",serif';
  const rng=i=>{const n=Math.sin(i*12.971+21)*3432.387;return n-Math.floor(n)};
  function txt(x,y,text,n,col,align='left',brush=false){
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
    c.font=(brush?'':'bold ')+n+'px '+(brush?face:kai);
    c.fillText(text,x,y);
  }
  function grad(x,y,u,v,...cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fillStyle=col;c.fill();
  }
  function shape(p,col,w=0){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    else{c.closePath();c.fillStyle=col;c.fill()}
  }
  function bow(x,y,u,v,X,Y,col,width){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function band(x,y,w,h,col){
    const p=[x+10,y,x+w*.68,y-2,x+w-7,y+1];
    for(let i=0;i<20;i++)p.push(x+w-rng(i)*11,y+h*i/20);
    p.push(x+w-4,y+h,x+.35*w,y+h+1,x+5,y+h);
    for(let i=20;i>=0;i--)p.push(x+rng(i+43)*11,y+h*i/20);
    shape(p,col);
  }
  function star(x,y,r,col){
    shape([x-r,y,x-r*.14,y-r*.19,x,y-r*1.6,x+r*.15,y-r*.2,x+r,y,x+r*.15,y+r*.17,x,y+r*1.5,x-r*.12,y+r*.14],col);
  }
  function photo(key,i,x,y,height,d=1,tilt=0,alpha=1){
    const image=images[key];if(!image)return;
    const [l,t,r,b,p=(l+r)/2]=rects[key][i],z=height/(b-t);
    c.save();c.translate(x,y);c.scale(d*z,z);c.rotate(tilt);c.globalAlpha*=alpha;
    c.drawImage(image,l,t,r-l,b-t,l-p,t-b,r-l,b-t);c.restore();
  }
  function vapor(x,y,t,k,scale=1){
    if(quiet())return;
    c.save();c.translate(x,y);c.scale(scale,scale);
    for(let i=0;i<k;i++){
      const q=(t*.69+i*.37)%1,dx=(i-k/2)*15+Math.sin(q*7+i)*8;
      c.save();c.globalAlpha*=1-q;
      bow(dx,-q*44,dx+13,-q*44-10,dx-3,-q*44-23,'#fffadaad',3-q);
      c.restore();
    }
    c.restore();
  }
  function drawNPC(i,t=0){
    const w=quiet()?0:Math.sin(t*2.7+i);
    c.save();
    try{
      oval(0,0,32,5,'#2d160e6b');oval(0,0,20,3,'#21161663');
      photo('neighbors',[0,5,6][i],0,0,111+1.1*w,1,w*.009);
      if(i===0)vapor(-13,-69,t,3,.54);
      if(i===1){
        c.save();c.translate(-17,-54);c.rotate(-.06*w);
        shape([-9,-3,27,-4,30,11,15,12,12,22,-9,21],'#222c35');
        shape([-7,-2,25,-2,26,9,10,9,10,20,-7,19],'#5d97a2');
        rect(-6,13,16,2,ivory);rect(-6,16,16,1,ivory);
        for(let j=0;j<3;j++)shape([-4+j*10,3,-2+j*10,1,j*10,3,-2+j*10,5],ivory);
        c.restore();
      }
      if(i===2){
        c.save();c.translate(0,-46);c.rotate(.14+w*.019);
        rect(-32,-5,62,11,'#211917');rect(-30,-4,58,7,'#703f27');
        for(let j=0;j<3;j++)rect(-29,-3+j*2,56,.64,'#edc586');
        rect(-27,-5,2,9,'#efca87');rect(22,-5,2,9,'#efca87');
        c.restore();
      }
    }finally{c.restore()}
  }
  function portrait(){
    const a=images[s.i?'keepers':'cineLocals'];
    if(!a){c.save();c.translate(110,528);drawNPC(s.i,s.t);c.restore();return}
    const u=s.i===0?(s.phase==='done'?512:s.phase==='ready'?0:1024):s.i===1?0:512;
    const y=s.i?512:0;
    c.save();c.translate(106,540);
    if(!quiet())c.rotate(.012*Math.sin(2.4*s.t));
    c.scale(-1,1);
    c.drawImage(a,u+1,y+1,510,510,-88,-176,176,176);
    if(s.i===1){
      // A folded piece of the same indigo cloth hangs over her stick.
      const billow=quiet()?0:Math.sin(s.t*4.1);
      c.translate(-58,-117);c.rotate(-.08+.07*billow);
      shape([-22,-23,24,-22,23,15,12,16,12,37,-17,31],'#293a41');
      shape([-20,-21,22,-20,21,13,9,13,10,34,-15,29],grad(-20,0,20,0,'#427389','#7fa1ac','#315f76'));
      shape([-14,-19,-10,-20,-7,26,-12,28],'#203d523b');
      for(const h of [15,20])shape([-15,h,9,h+4],ivory,1.8);
      for(const p of [-10,2])shape([p,-9,p+4,-13,p+8,-9,p+4,-5],ivory);
    }
    c.restore();
  }
  function caption(){
    const b=book[s.i],win=s.phase==='done';
    let line,help;
    if(win){
      line=b[5];help='E  回街上      R  再练一次      回街后按 M 打开手札换招';
    }else if(!s.i){
      if(s.phase==='ready'){
        line=s.miss?'落锅了。再来，面快碰到锅沿时就颠！':'第一下要追上，第二下才送得远。';
        help=s.n?'E  重新起锅      落到金边时按 E，补最后一颠':'E  起锅      面落回金边时再按 E，接连颠两回';
      }else{
        line=canToss()?'趁热，就这会儿！':s.flash?'手别急，等面落下来。':s.n?'再颠一回，这一锅就能出摊了！':'看锅沿，泛金光时往上抬。';
        help=canToss()?'E  颠起来！':'等面落到金边，再按 E';
      }
    }else if(s.i===1){
      line=s.stall?'被子挡住了，往'+(s.n%2?'下':'上')+'挪挪，别碰湿布！':'风从哪边钻，你就跟着从哪边过。';
      help='按住 D 往右走      W 往上，S 往下，沿青色风痕过三道被';
    }else if(s.phase==='ready'){
      line='三处断弦还有余音。你听听，哪一处先响？';
      help='E  听示范      记住亮起的三个位置，照次序拨弦';
    }else if(s.phase==='echo'){
      line=s.n?'对了，接着把余下的弦续上。':'轮到你了。慢慢来，头一声在哪儿？';
      help='按刚才的次序拨 A、W、D      E  重听余下的弦';
    }else{
      line=s.phase==='retry'?'拨错了。听听还没接好的弦。':'听这一声，看哪根弦在颤。';
      help='先听完，再按相同次序拨弦';
    }
    const p=[-10,545,-10,421];for(let i=0;i<=98;i++)p.push(i*10,424+2.7*rng(i)-5*Math.sin(i*.08));
    p.push(968,545);
    shape(p,grad(0,415,0,540,'#d0a260','#f5e4bd','#edcd97'));
    for(let j=0;j<160;j++)rect(960*rng(j),435+104*rng(j+13),1+rng(j+23)*27,.8,'#78472312');
    rect(204,481,703,1,'#84512e5c');
    portrait();
    const label=b[3],w=label.length*18+27;
    band(204,440,w,32,red);
    txt(204+w/2,456,label,17,ivory,'center');
    txt(218+w,456,line,20,ink);
    txt(216,508,help,18,canToss()?red:'#3b261a');
    txt(914,508,'Esc  回街上',16,'#65432e','right');
  }
  function title(){
    const b=book[s.i];
    rect(0,0,960,126,grad(0,0,0,126,'#0e1b21ed','#0c1920a5','#0d202000'));
    band(31,20,40,65,red);txt(51,39,'奇',19,ivory,'center');txt(51,65,'遇',19,ivory,'center');
    txt(84,29,b[1]+'  ·  '+(s.again?'故地重温':'市井见闻'),15,gold);
    txt(82,68,b[2],38,ivory,'left',true);
    if(s.phase==='done')return;
    txt(918,35,b[4],26,ivory,'right',true);
    const count=s.i?3:2;
    for(let j=0;j<count;j++){
      const x=915-(count-1-j)*25;
      shape([x-9,69,x,60,x+9,69,x,78],ink);
      shape([x-7,69,x,62,x+7,69,x,76],j<s.n?gold:'#f5dfb451');
      if(j<s.n)star(x,69,4,'#fff6de');
    }
    txt(905-count*25,69,['颠锅','过巷','续弦'][s.i],16,ivory,'right');
  }
  function wok(){
    const t=s.t,serve=s.phase==='done',flight=serve?cap(s.age/.58):0;
    const u=s.phase==='toss'?smooth(s.age/hang()):flight;
    const q=cap((t-s.stamp)/.32),flip=quiet()?0:Math.sin(q*pi);
    const goldEdge=canToss(),color=goldEdge?gold:'#b99e72';
    // Glazed bowl, stove and iron pan.
    rect(0,359,960,81,grad(0,359,0,439,'#91512e','#54291d','#271f1a'));
    for(let i=0;i<64;i++)rect(960*rng(i)-71,362+rng(i+16)*60,47+140*rng(i+20),1.2,i%2?'#250e0c52':'#f69d6038');
    oval(491,391,166,19,'#211613ab');
    oval(491,384,129,20,ink);
    rect(362,352,258,32,'#43312b');
    oval(491,352,129,23,'#171b1c');
    for(let i=0;i<18;i++){
      const x=385+i*12,h=8+Math.sin(i*.18)*31+(quiet()?0:Math.sin(t*13+i*5)*8);
      shape([x,365,x-9,350,x+2,351-h,x+10,348,x+5,366],i%2?'#eb7525':'#edae45');
    }
    photo('items',0,774,393,130);
    if(flight<.98){
      oval(771,325,47,19,'#fff2dc');oval(771,325,44,16,'#9b7955');
      oval(771,328,40,13,'#fbedd9');
    }else vapor(777,303,t,5);
    c.save();c.translate(490,309-24*flip);c.rotate(-flip*.096);
    shape([-122,5,-284,-27,-276,-42,-114,-8],'#1f2221');
    shape([-135,1,-275,-27,-271,-38,-133,-10],'#8a492b');
    c.beginPath();c.moveTo(-151,0);c.bezierCurveTo(-130,85,130,85,151,0);
    c.fillStyle=grad(-130,0,131,41,'#152932','#405563','#142329','#344448');c.fill();
    oval(0,0,153,29,color);oval(0,0,147,25,'#142124');
    oval(0,-2,137,19,'#203138');
    c.restore();
    if(serve&&flight>=.98)return;
    const h=4*u*(1-u)*(serve?135:s.n?165:141);
    const x=serve?490+281*flight:490+(quiet()?0:Math.sin(2*pi*u)*34),y=303-h-flip*18+27*flight;
    vapor(x,y-48,t,6,1.05);
    c.save();c.translate(x,y-11);
    if(!quiet())c.rotate(u*2*pi);
    const stretch=1-.22*Math.sin(pi*u);c.scale(stretch*(1-.46*flight),(1-.41*flight)/stretch);
    const lift=Math.sin(u*pi);
    for(let j=0;j<10;j++){
      const dx=j%2?1:-1,reach=75+18*rng(j)+lift*25;
      const v=lift*23*Math.sin(j+u*5);
      bow(dx*52,11,reach*dx,21+v,dx*55,-18+v,'#743411',5.5);
      bow(dx*52,11,reach*dx,21+v,dx*55,-18+v,j%3?gold:'#f79532',2.8);
    }
    oval(0,-5,83,31,'#643019');
    c.save();oval(0,-5,80,29,'#c66f25');c.clip();
    if(images.items)c.drawImage(images.items,49,135,229,103,-81,-35,162,60);
    c.restore();
    for(let i=0;i<37;i++){
      const a=i*2.39,r=Math.sqrt(rng(77+i))*(1+lift*.77);
      oval(Math.cos(a)*66*r,(Math.sin(a)*25-9)*r,3.2,2.3,['#574227','#a4b64d','#f69b30','#357347','#ffe1a4'][i%5]);
    }
    c.restore();
    if(goldEdge){
      bow(339,308,490,366,641,308,'#ffd44e',5);
      star(340,306,11,ivory);star(642,306,11,ivory);
      band(409,119,162,44,'#982f20');txt(490,141,'E  颠锅',24,ivory,'center');
    }
  }
  function quilt(i){
    const x=gates[i],v=i%2?270:400;
    const gust=s.dash&&i===s.n?Math.sin(cap((s.t-s.stamp)/.34)*pi):0;
    const p=quiet()?.62:.5+.5*Math.sin(4.1*s.t-1.6*i)+gust*.64;
    const tone=['#35647c','#a74532','#28595a'][i];
    c.save();c.translate(x,v);
    const edge=k=>-10-(.5-.5*Math.sin(k*.14))*p*22+Math.sin(k*.57+s.t*3)*(quiet()?0:3);
    const h=i%2?143:115;
    oval(0,-1,83,8,'#20222377');
    for(const xx of [-84,82]){
      rect(xx-4,-h-18,8,h+16,'#3f291b');
      rect(xx-2,-h-17,4,h+14,'#bb8d58');
      for(let j=0;j<4;j++)rect(xx-4,-h+j*31,9,3,'#572f1b');
    }
    bow(-107,-h-5,0,-h+6,107,-h-6,'#513620',5);
    bow(-107,-h-6,0,-h+5,107,-h-7,'#d7aa69',1.8);
    const hem=[];
    for(let k=0;k<=24;k++)hem.push(61-k*5,edge(12-k));
    shape([-62,-h,62,-h,...hem],'#121e27');
    shape([-59,-h+1,60,-h+1,...hem.map((n,j)=>j%2?n-3:n)],tone);
    shape([-59,-h+1,60,-h+1,...hem.map((n,j)=>j%2?n-3:n)],
      grad(-60,-h,60,-36,'#ffecbf57','#ffebbd0f','#101f3a43','#fff8e133','#0f233848'));
    for(let k=0;k<4;k++){
      const xx=-38+k*24;
      bow(xx,-h+1,xx-3-p*3,-h*.5,xx-3,edge(k*5-8)-17,'#190f2151',2.2);
      bow(xx+2,-h+1,xx-p*4,-h*.5,xx,edge(k*5-8)-17,'#fff6d941',1);
    }
    for(let j=0;j<5;j++){
      const xx=-60+24*j;
      shape([xx,-h+2,xx+9,-h+1,xx+10,edge(j*5-12)-8,xx+1,edge(j*5-12)-6],'#ffebb921');
      for(let k=-h+17;k<-39;k+=26){
        const y=k+10*(j%2);
        shape([xx+6,y,xx+11,y-5,xx+16,y,xx+11,y+5],'#f4daaeb6');
        oval(xx+11,y,2,2,tone);
      }
    }
    for(const dy of [10,16])shape(hem.map((n,k)=>k%2?n-dy:n),'#ffe7b9',dy===10?3:1.6);
    for(const xx of [-48,43]){rect(xx,-h-9,8,24,'#40291e');rect(xx,-h-9,5,21,'#e1ab64')}
    c.restore();
  }
  function lane(){
    const t=s.t,q=s.dash?cap((t-s.stamp)/.34):0;
    for(let j=0;j<3;j++){
      const x=gates[j],y=j%2?371:272;
      if(j<s.n)continue;
      c.save();c.translate(x,y);
      c.globalAlpha=j===s.n?1:.44;
      oval(0,-6,77,13,'#0a1c24cf');
      for(let k=0;k<3;k++){
        const d=quiet()?0:((t*68+k*25)%50)-25;
        bow(-61+d,k*5-5,-17+d,k*5-12,44+d,k*5-6,k===1?'#ffedab':mint,k===1?2.9:1.5);
      }
      shape([50,-16,70,-7,44,3,53,-7],ivory);
      if(j===s.n&&s.stall){
        const shift=quiet()?0:4*Math.cos(8*t);
        c.translate(-65,shift);
        c.scale(1,j%2?-1:1);
        shape([-10,-2,0,-12,10,-2,0,-6],gold);
      }
      c.restore();
    }
    const hero=()=>{
      const k=s.dash?11:s.move?[1,2,3,1][Math.floor(s.walk*12)%4]:0;
      const foot=s.y-(s.dash?17*Math.sin(q*pi):0);
      oval(s.x,s.y,38,7,'#17191887');
      if(s.dash&&!quiet()){
        c.save();c.globalAlpha=Math.sin(q*pi);
        for(let j=0;j<5;j++){
          const dx=s.dash.from+q*(54+j*7),dy=s.y-22-j*10;
          bow(dx,dy,dx+35,dy-15,s.x+14,dy+2,j%2?'#a9ffef':'#fff4c9',2.8-j*.39);
        }
        c.restore();
      }
      if(s.dash&&!quiet())for(let j=3;j>0;j--){
        photo('hero',k,Math.max(s.dash.from,s.x-j*24),foot,87,1,0,.4-.085*j);
      }
      photo('hero',k,s.x,foot,s.dash?87:109,s.d);
    };
    quilt(1);quilt(0);quilt(2);hero();
  }
  function qin(){
    const u=s.t-s.stamp,playing=u<.61&&s.pulse>=0;
    oval(486,358,403,34,'#0f1d21ab');
    const outline=[88,182,155,164,203,172,226,180,254,178,290,168,746,168,789,180,806,168,870,171,882,195,882,312,866,336,803,335,782,322,745,332,269,330,225,323,179,339,85,326];
    shape(outline.map((v,j)=>j%2?v+16:v),'#321d17');
    shape(outline.map((v,j)=>j%2?v+10:v),'#925233');
    shape(outline.map((v,j)=>j%2?v+8:v),'#4a281e');
    shape(outline,grad(0,166,0,350,'#bb7543','#642f24','#331d1a','#572d24','#b26735'));
    for(let i=0;i<90;i++)rect(112+621*rng(71+i),189+132*rng(34+i),30+87*rng(18+i),.8,'#ffb97919');
    shape(outline.slice(0,20),'#dfa973',2);
    for(let j=0;j<13;j++){
      const x=175+j*51,r=j===6?5:3.35;
      oval(x,192,r+1.4,r+1.4,'#532c22');oval(x,192,r,r,'#edd3a7');oval(x-1,190.6,1.3,1.1,'#fff8df');
    }
    for(const x of [100,861]){
      const col='#d3a66f';
      shape([x,220,x-10,250,x,280,x+10,250,x,220],col,1.2);
      shape([x,238,x-5,250,x,262,x+5,250],col);
      for(let j=0;j<5;j++)bow(x-4,212+13*j,x+11,220+13*j,x-4,226+13*j,'#c89e6959',1);
    }
    c.save();c.translate(852,328);c.rotate(quiet()?0:.075*Math.sin(s.t*3));
    for(let j=0;j<13;j++){
      const x=j-6;
      bow(0,19,x,41,1.6*x,64+9*rng(j),j%3?'#af3f2a':'#ed9f53',2.2);
    }
    for(const [dy,col] of [[5,'#612518'],[11,'#ebc989'],[17,'#bf3d29'],[21,'#e5af5d']])oval(0,dy,6,4,col);
    c.restore();
    for(const x of [133,828]){
      rect(x-6,187,13,134,'#221e1d');rect(x-6,187,3,134,'#b88357');
    }
    for(let j=0;j<7;j++){
      const y=212+16*j,i=[4,2,5].indexOf(j);
      const joined=i<0||s.sequence.slice(0,s.n).includes(i);
      const active=playing&&i===s.pulse,bright=active?gold:joined?ivory:'#ebc58b';
      const trem=active&&!quiet()?Math.sin(u*48)*16*(1-u/.61):0;
      if(joined)bow(115,y,485,y+trem,849,y,bright,active?3:1.2);
      else{
        const x=pegs[i];
        bow(115,y,x-30,y,x-11,y+6+trem*.45,bright,2);
        bow(849,y,x+29,y,x+11,y-6+trem*.45,bright,2);
        oval(x-11,y+6+trem*.45,3,3,bright);oval(x+11,y-6+trem*.45,3,3,bright);
      }
    }
    pegs.forEach((x,i)=>{
      const active=playing&&i===s.pulse,ok=s.sequence.slice(0,s.n).includes(i),y=212+16*[4,2,5][i];
      if(active){
        c.save();c.globalAlpha=.9-cap(u/.68);
        for(let j=0;j<3;j++){
          c.beginPath();c.ellipse(x,y,35+j*17+u*50,24+8*j+u*28,0,0,2*pi);
          c.lineWidth=2.5-j*.6;c.strokeStyle=gold;c.stroke();
        }
        c.restore();star(x,y,16,ivory);
        if(!quiet())for(let j=0;j<7;j++){
          const a=j*pi*2/7,d=17+u*75;
          star(x+d*Math.cos(a),y+d*.7*Math.sin(a),3*(1-u/.61),gold);
        }
      }
      oval(x,362,26,26,ink);oval(x,362,23.5,23.5,active?gold:ok?mint:'#57301f');
      oval(x,362,21,21,active?gold:ok?'#335f51':'#18262b');
      txt(x,363,notes[i].slice(3),25,active?ink:ivory,'center');
    });
    if(s.phase==='listen'||s.phase==='echo'){
      band(386,105,192,42,'#12282be6');
      txt(482,126,s.phase==='listen'?'老琴师示范':'轮到你了',21,s.phase==='listen'?gold:mint,'center');
    }
  }
  function reveal(){
    const t=s.age-(s.i?0:.61),b=book[s.i],a=quiet()?1:smooth(t/.32);
    if(t<0)return;
    rect(0,0,960,540,'#0e1e26bd');
    const r=quiet()?.62:(t%2.24)/2.24;
    c.save();c.globalAlpha=a;
    band(150,129,673,235,'#eecf93');
    band(155,132,665,227,'#f3e2be');
    oval(323,317,94,10,'#69411e48');
    if(!s.i){
      const x=230+157*smooth((r-.12)/.68),y=316-47*Math.sin(pi*cap((r-.12)/.68));
      const k=r<.12||r>.82?0:r<.26||r>.47&&r<.55?8:r<.47?9:10;
      photo('hero',k,x,y,131);
      if(k===9||k===10){
        const high=k===10;
        bow(x+16,y-46,x+94,y-(high?102:74),x+(high?53:84),y-(high?123:94),red,4);
        bow(x+33,y-50,x+98,y-(high?108:75),x+(high?58:86),y-(high?122:97),'#753323',1.4);
      }
    }else if(s.i===1){
      const x=240+164*smooth((r-.17)/.49);
      for(let j=3;j>=0;j--)photo('hero',r<.17||r>.66?0:11,x-j*28,314,r<.17||r>.66?145:92,1,0,j?.36-.07*j:1);
    }else{
      if(images.shenyan){
        const lift=cap((r-.07)/.24);
        const [l,h]=lift<.48?[372,25]:[12,25];
        c.drawImage(images.shenyan,l,h,327,320,192,169,149,146);
      }else photo('hero',6,261,315,143);
      for(let j=0;j<3;j++){
        const d=cap(3*r-j*.54-.36),x=322+d*127;
        c.save();c.globalAlpha*=Math.sin(d*pi);
        bow(x,186,x+61,248,x,312,'#1f584f',8);bow(x+5,200,x+60,250,x+6,308,red,2);
        c.restore();
      }
    }
    band(520,175,124,34,red);txt(582,193,s.again?'温故知新':s.newMove?'领悟新招':'招式演练',19,ivory,'center');
    txt(518,252,guide()?.native?'贴水行舟':b[4],44,ink,'left',true);
    txt(520,307,guide()?.native?'Q 学艺换招 · 长按 L 松手':['空中点 L　·　一格气','地面长按 L','地面长按 L，松手出招'][s.i],18,'#72412c');
    c.restore();
  }
  function draw(dt=0){
    if(!s)return;
    for(let n=cap(Number(dt)||0,0,.25);n>1e-8;n-=1/60)tick(Math.min(n,1/60));
    c.save();
    try{
      c.lineJoin=c.lineCap='round';
      // Only this vignette places another playable actor on the street.
      // Keep that alley empty behind him so the street body is not doubled.
      if(s.i===1&&images.alley)c.drawImage(images.alley,0,0,960,540);
      rect(0,0,960,540,s.i===1?'#09232d55':'#0a1e2b52');
      if(!s.i)wok();else if(s.i===1)lane();else qin();
      title();if(s.phase==='done')reveal();caption();
    }finally{c.restore()}
  }
  return {open,control,draw,drawNPC,status};
})();
